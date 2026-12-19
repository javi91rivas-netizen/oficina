import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const core = await readFile(new URL('./core.js', import.meta.url), 'utf8');
const vm = await import('node:vm');
const sandbox = { URL, Date, globalThis: {} };
vm.runInNewContext(core, sandbox);
const rules = sandbox.globalThis.SocialHQ;
test('requires a title and known channel', () => {
  assert.ok(rules.validatePost({title:'',platform:'Other'}).length >= 2);
});
test('accepts valid HTTPS asset and normal post', () => {
  assert.equal(rules.validatePost({title:'Test',platform:'Instagram',copy:'hello',asset:'https://drive.google.com/file'}).length, 0);
});
test('rejects insecure and malformed asset URLs', () => {
  assert.ok(rules.validatePost({title:'Test',platform:'TikTok',asset:'http://example.com'}).length);
  assert.ok(rules.validatePost({title:'Test',platform:'TikTok',asset:'not-a-url'}).length);
});
test('enforces platform caption limits', () => {
  assert.ok(rules.validatePost({title:'Test',platform:'Instagram',copy:'x'.repeat(2201)}).length);
  assert.equal(rules.validatePost({title:'Test',platform:'YouTube',copy:'x'.repeat(5000)}).length, 0);
});
test('state transitions require CEO approval before scheduling', () => {
  assert.equal(rules.canTransition('draft','approval'), true);
  assert.equal(rules.canTransition('draft','scheduled'), false);
  assert.equal(rules.canTransition('approved','scheduled'), true);
  assert.equal(rules.canTransition('failed','scheduled'), true);
});
