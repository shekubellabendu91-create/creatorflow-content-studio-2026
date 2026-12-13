'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../demo/cloud-sync.js'), 'utf8');

function makeHarness({ session = null, user = null, rows = [] } = {}) {
  const calls = { upserts: [], filters: [], deletes: 0, signUps: [], signIns: [] };
  const auth = {
    async getSession() {
      return { data: { session: session ? { user: session } : null }, error: null };
    },
    async signUp(credentials) {
      calls.signUps.push(credentials);
      return { data: { user: user || { id: 'new-user' }, session: null }, error: null };
    },
    async signInWithPassword(credentials) {
      calls.signIns.push(credentials);
      return { data: { user: user || { id: 'signed-in-user' }, session: { user: user || { id: 'signed-in-user' } } }, error: null };
    },
    async signOut() { return { error: null }; }
  };

  const client = {
    auth,
    from(table) {
      assert.equal(table, 'content_packs');
      const query = {
        upsert(row, options) {
          calls.upserts.push({ row, options });
          query.result = { data: { ...row, created_at: '2026-12-13T00:00:00Z', updated_at: '2026-12-13T00:00:00Z' }, error: null };
          return query;
        },
        select() { return query; },
        single() { return Promise.resolve(query.result || { data: null, error: null }); },
        eq(column, value) {
          calls.filters.push([column, value]);
          return query;
        },
        order() { return query; },
        limit() { query.result = { data: rows, error: null }; return query; },
        delete() { calls.deletes += 1; query.result = { data: null, error: null }; return query; },
        then(resolve, reject) { return Promise.resolve(query.result || { data: null, error: null }).then(resolve, reject); }
      };
      return query;
    }
  };

  const window = {
    CREATORFLOW_SUPABASE_CONFIG: {
      url: 'https://example.supabase.co',
      publishableKey: 'sb_publishable_test'
    },
    supabase: { createClient: () => client }
  };
  vm.runInNewContext(source, { window, crypto: { randomUUID: () => '11111111-1111-4111-8111-111111111111' }, TypeError, Error });
  return { cloud: window.CreatorFlowCloud, calls };
}

const validPack = {
  topic: 'Small business marketing',
  platform: 'instagram',
  tone: 'friendly',
  brand: 'Example Studio',
  audience: 'Small business owners',
  outputs: {
    hook: 'A useful hook',
    script: 'A complete script',
    caption: 'A caption',
    cta: 'Follow for more',
    hashtags: '#marketing'
  }
};

test('signed-out visitors receive a normal null user state', async () => {
  const { cloud } = makeHarness();
  assert.equal(await cloud.currentUser(), null);
});

test('cloud library operations require authentication', async () => {
  const { cloud } = makeHarness();
  await assert.rejects(() => cloud.savePack(validPack), /Sign in before saving/);
  await assert.rejects(() => cloud.listPacks(), /Sign in to open/);
  await assert.rejects(() => cloud.deletePack('11111111-1111-4111-8111-111111111111'), /Sign in to manage/);
});

test('savePack assigns the authenticated owner and upserts a complete pack', async () => {
  const owner = { id: 'owner-123' };
  const { cloud, calls } = makeHarness({ session: owner });
  const saved = await cloud.savePack(validPack);
  assert.equal(saved.user_id, owner.id);
  assert.equal(saved.topic, validPack.topic);
  assert.equal(calls.upserts[0].options.onConflict, 'id');
  assert.equal(calls.upserts[0].row.brand_name, validPack.brand);
  assert.equal(calls.upserts[0].row.target_audience, validPack.audience);
});

test('listPacks filters results to the authenticated owner', async () => {
  const owner = { id: 'owner-456' };
  const row = {
    id: '11111111-1111-4111-8111-111111111111',
    topic: 'Launch plan',
    platform: 'tiktok',
    tone: 'bold',
    brand_name: '',
    target_audience: '',
    outputs: validPack.outputs
  };
  const { cloud, calls } = makeHarness({ session: owner, rows: [row] });
  const packs = await cloud.listPacks();
  assert.equal(packs.length, 1);
  assert.equal(packs[0].cloudId, row.id);
  assert.ok(calls.filters.some(([column, value]) => column === 'user_id' && value === owner.id));
});

test('deletePack validates IDs and scopes deletion to the authenticated owner', async () => {
  const owner = { id: 'owner-789' };
  const { cloud, calls } = makeHarness({ session: owner });
  await assert.rejects(() => cloud.deletePack('not-a-uuid'), /valid cloud content ID/);
  await cloud.deletePack('11111111-1111-4111-8111-111111111111');
  assert.equal(calls.deletes, 1);
  assert.deepEqual(calls.filters, [
    ['id', '11111111-1111-4111-8111-111111111111'],
    ['user_id', owner.id]
  ]);
});

test('sign-up enforces a minimum password length and passes normalized email', async () => {
  const { cloud, calls } = makeHarness();
  await assert.rejects(() => cloud.signUp('user@example.com', 'short'), /at least 10 characters/);
  await cloud.signUp(' user@example.com ', 'long-enough-password');
  assert.equal(calls.signUps[0].email, 'user@example.com');
  assert.equal(calls.signUps[0].password, 'long-enough-password');
});

test('savePack rejects incomplete or invalid content', async () => {
  const { cloud } = makeHarness({ session: { id: 'owner-123' } });
  await assert.rejects(() => cloud.savePack({ ...validPack, platform: 'unknown' }), /platform is invalid/);
  await assert.rejects(() => cloud.savePack({ ...validPack, outputs: { hook: 'Only a hook' } }), /incomplete/);
});
