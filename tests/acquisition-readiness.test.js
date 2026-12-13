'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('public Supabase browser config contains only the publishable key', () => {
  const config = read('demo/supabase-config.js');
  assert.match(config, /sb_publishable_/);
  assert.doesNotMatch(config, /service_role|sb_secret_|SUPABASE_SERVICE_ROLE_KEY/i);
});

test('AI generation calls the server-side Worker, not a model API from browser code', () => {
  const ai = read('demo/ai-generator.js');
  assert.match(ai, /creatorflow-ai\.shekubellabendu91\.workers\.dev/);
  assert.doesNotMatch(ai, /sk-[A-Za-z0-9]{20,}|OPENAI_API_KEY|ANTHROPIC_API_KEY/);
  assert.match(ai, /AbortController/);
});

test('standard generator renders user-facing content without unsafe HTML sinks', () => {
  const app = read('demo/app.js');
  const content = read('demo/content.js');
  assert.match(app, /textContent/);
  assert.doesNotMatch(app, /innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function/);
  assert.doesNotMatch(content, /innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function/);
});

test('acquisition docs explicitly disclose pre-revenue status and open diligence', () => {
  const brief = read('docs/acquisition-readiness/01-ACQUISITION-READINESS.md');
  assert.match(brief, /Revenue: US\$0/);
  assert.match(brief, /Paying customers: 0/);
  assert.match(brief, /cannot substitute for real revenue/);
  assert.match(brief, /backup-restore drills/);
});

test('revenue template begins at zero and cannot imply fabricated traction', () => {
  const csv = read('docs/acquisition-readiness/05-REVENUE-METRICS-TEMPLATE.csv');
  assert.match(csv, /paid_customers,mrr_usd/);
  assert.match(csv, /2026-12,0,0/);
});
