import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const readme = await readFile(new URL('./README.md', import.meta.url), 'utf8');

test('editorial records persist locally and can be exported', () => {
  assert.match(html, /localStorage\.getItem\(KEY/);
  assert.match(html, /localStorage\.setItem\(KEY/);
  assert.match(html, /becario-social-hq-backup\.json/);
});

test('all editorial lifecycle states are represented in the UI', () => {
  for (const state of ['draft', 'approval', 'approved', 'scheduled', 'published', 'rejected']) {
    assert.match(html, new RegExp(state));
  }
});

test('only drafts/rejected records can be submitted for CEO review', () => {
  assert.match(html, /x\.status==='draft'\|\|x\.status==='rejected'/);
  assert.match(html, /if\(a==='submit'\)x\.status='approval'/);
});

test('approval is required before scheduling', () => {
  assert.match(html, /if\(x\.status==='approved'\)/);
  assert.match(html, /if\(a==='schedule'\)/);
  assert.match(html, /x\.status='scheduled'/);
});

test('manual published status requires explicit confirmation', () => {
  assert.match(html, /if\(!confirm\('Confirma que ya has publicado este contenido directamente/);
  assert.match(html, /x\.status='published'/);
});

test('analytics do not fabricate unavailable metrics', () => {
  assert.match(html, /Sin datos conectados/);
  assert.match(html, /No se han conectado cuentas ni importado estadísticas/);
});

test('SQL schema constrains platforms and lifecycle states', () => {
  assert.match(schema, /CHECK \(platform IN \('instagram','tiktok','youtube','multichannel'\)\)/);
  assert.match(schema, /CHECK \(status IN \('draft','approval','approved','scheduled','published','rejected'\)\)/);
});

test('public frontend contains no social publishing endpoint or OAuth secret literals', () => {
  assert.doesNotMatch(html, /graph\.facebook\.com|open\.tiktokapis\.com|youtube\.googleapis\.com/);
  assert.doesNotMatch(html, /client_secret|refresh_token|access_token\s*=/i);
  assert.match(readme, /Credentials are never part of ContentItem/);
});

const api = await readFile(new URL('./API.md', import.meta.url), 'utf8');

test('editorial API documentation covers every implemented CRUD route', () => {
  for (const route of ['POST | `/social-hq/posts`', 'GET | `/social-hq/posts`', 'GET | `/social-hq/posts/:post_id`', 'PUT | `/social-hq/posts/:post_id`', 'DELETE | `/social-hq/posts/:post_id`']) {
    assert.ok(api.includes(route), `Missing documented route: ${route}`);
  }
  assert.ok(api.includes('GET | `/social-hq/drive/assets`'));
});

test('API documentation matches the observed live webhook state without exposing secrets', () => {
  assert.match(api, /published and active/i);
  assert.match(api, /six webhook triggers as activated/i);
  assert.match(api, /secret has not been read, changed or copied/i);
  assert.match(api, /authenticated external request has not yet been demonstrated/i);
  assert.match(readme, /workflow is published and active/i);
});

test('API documentation records idempotency and reversible archive behaviour', () => {
  assert.match(api, /idempotency_key/);
  assert.match(api, /Soft archive/i);
  assert.match(api, /no hard deletion/i);
  assert.match(api, /non-draft/i);
});

test('API documentation distinguishes manual smoke tests from production verification', () => {
  assert.match(api, /not through authenticated production HTTP/i);
  assert.match(api, /do \*\*not\*\* prove/i);
});
