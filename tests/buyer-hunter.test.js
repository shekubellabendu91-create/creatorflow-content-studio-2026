'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../buyer-hunter/index.html'), 'utf8');
const scriptMatch = html.match(/<script>\s*([\s\S]*?)<\/script>/);

test('Buyer Hunter inline JavaScript parses', () => {
  assert.ok(scriptMatch, 'inline application script exists');
  assert.doesNotThrow(() => new vm.Script(scriptMatch[1]));
});

test('starter prospects include public source URLs and fit explanations', () => {
  assert.match(scriptMatch[1], /source_url:/);
  assert.match(scriptMatch[1], /score_explanation:/);
  assert.match(scriptMatch[1], /Regium Touch/);
  assert.match(scriptMatch[1], /SureSwift Capital/);
});

test('prospect imports are duplicate-safe by owner and canonical domain', () => {
  assert.match(scriptMatch[1], /onConflict:'owner_id,canonical_domain',ignoreDuplicates:true/);
  assert.match(scriptMatch[1], /canonical_domain/);
});

test('outreach is draft-first and requires owner confirmation to record sending', () => {
  assert.match(scriptMatch[1], /bh_outreach_drafts/);
  assert.match(scriptMatch[1], /Have you actually sent this message\?/);
  assert.match(scriptMatch[1], /window\.open\(url,'_blank','noopener'\)/);
  assert.doesNotMatch(scriptMatch[1], /gmail\.googleapis\.com/);
});

test('bounced contacts are blocked from new outreach drafts', () => {
  assert.match(scriptMatch[1], /contact_status==='bounced_or_rejected'/);
  assert.match(scriptMatch[1], /contact_status:'bounced_or_rejected'/);
});

test('only confirmed payments contribute to the revenue metric', () => {
  assert.match(scriptMatch[1], /sales\.filter\(x=>x\.payment_status==='confirmed'\)/);
  assert.match(scriptMatch[1], /confirmed\.forEach/);
});

test('pre-revenue facts and mobile layout are preserved', () => {
  assert.match(html, /US\$0 · pre-revenue/);
  assert.match(html, /US\$10,000 · negotiable/);
  assert.match(html, /@media\(max-width:560px\)/);
});
