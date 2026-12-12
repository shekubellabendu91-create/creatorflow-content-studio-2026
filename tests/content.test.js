'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanTopic, validateTopic, topicHashtag, buildContent } = require('../demo/content.js');

test('cleanTopic removes control characters and normalizes whitespace', () => {
  assert.equal(cleanTopic('  creator\n  tools\t'), 'creator tools');
});

test('validateTopic rejects empty topics', () => {
  assert.throws(() => validateTopic('   '), { name: 'TypeError' });
});

test('validateTopic enforces the 200 character limit', () => {
  assert.equal(validateTopic('x'.repeat(200)).length, 200);
  assert.throws(() => validateTopic('x'.repeat(201)), { name: 'RangeError' });
});

test('topicHashtag creates a normalized hashtag', () => {
  assert.equal(topicHashtag('Café & Social Media'), '#cafesocialmedia');
});

test('buildContent returns all required non-empty fields for each platform', () => {
  for (const platform of ['tiktok', 'instagram', 'youtube', 'facebook']) {
    const pack = buildContent('small business marketing', platform, 'friendly');
    for (const field of ['hook', 'script', 'caption', 'cta', 'hashtags']) {
      assert.equal(typeof pack[field], 'string');
      assert.ok(pack[field].trim().length > 0, field + ' should not be empty');
    }
  }
});

test('buildContent includes readable line breaks in the shooting plan', () => {
  const pack = buildContent('study habits', 'youtube', 'educational');
  assert.match(pack.script, /SCENE-BY-SCENE SHOOTING PLAN\n1\./);
  assert.match(pack.script, /\n2\./);
});

test('buildContent rotates through variants and safely falls back for unknown tone', () => {
  const first = buildContent('creator tools', 'tiktok', 'friendly', 0);
  const second = buildContent('creator tools', 'tiktok', 'friendly', 1);
  const fallback = buildContent('creator tools', 'tiktok', 'unknown-tone', 0);
  assert.notEqual(first.hook, second.hook);
  assert.ok(fallback.hook.length > 0);
});
