import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const readme = await readFile(new URL('./README.md', import.meta.url), 'utf8');

test('editorial records persist locally and can be exported', () => {
  assert.match(html, /localStorage\\.getItem\\(KEY/);
  assert.match(html, /localStorage\\.setItem\\(KEY/);
  assert.match(html, /becario-social-hq-backup\\.json/);
});

test('all editorial lifecycle states are represented in the UI', () => {
  for (const state of ['draft', 'approval', 'approved', 'scheduled', 'published', 'rejected']) {
    assert.match(html, new RegExp(state));
  }
});

test('only drafts/rejected records can be submitted for CEO review', () => {
  assert.match(html, /x\\.status==='draft'\\|\\|x\\.status==='rejected'/);
  assert.match(html, /if\\(a==='submit'\\)x\\.status='approval'/);
});

test('approval is required before scheduling', () => {
  assert.match(html, /if\\(x\\.status==='approved'\\)/);
  assert.match(html, /if\\(a==='schedule'\\)/);
  assert.match(html, /x\\.status='scheduled'/);
});

test('manual published status requires explicit confirmation', () => {
  assert.match(html, /if\\(!confirm\\('Confirma que ya has publicado este contenido directamente/);
  assert.match(html, /x\\.status='published'/);
});

test('analytics do not fabricate unavailable metrics', () => {
  assert.match(html, /Sin datos conectados/);
  assert.match(html, /No se han conectado cuentas ni importado estadísticas/);
});

test('SQL schema constrains platforms and lifecycle states', () => {
  assert.match(schema, /CHECK \\(platform IN \\('instagram','tiktok','youtube','multichannel'\\)\\)/);
  assert.match(schema, /CHECK \\(status IN \\('draft','approval','approved','scheduled','published','rejected'\\)\\)/);
});

test('public frontend contains no social publishing endpoint or OAuth secret literals', () => {
  assert.doesNotMatch(html, /graph\\.facebook\\.com|open\\.tiktokapis\\.com|youtube\\.googleapis\\.com/);
  assert.doesNotMatch(html, /client_secret|refresh_token|access_token\\s*=/i);
  assert.match(readme, /interfaz web mantiene sus borradores locales/);
});

const api = await readFile(new URL('./API.md', import.meta.url), 'utf8');

test('editorial API documentation covers every implemented CRUD route', () => {
  for (const route of ['POST | `/social-hq/posts`', 'GET | `/social-hq/posts`', 'GET | `/social-hq/posts/:post_id`', 'PUT | `/social-hq/posts/:post_id`', 'DELETE | `/social-hq/posts/:post_id`']) {
    assert.ok(api.includes(route), `Missing documented route: ${route}`);
  }
});

test('editorial API is published but remains gated pending external authentication verification', () => {
  assert.match(api, /Runtime is published and active/i);
  assert.match(api, /External HTTP authentication has \\*\\*not\\*\\* been independently tested/i);
  assert.match(api, /secret has not been read, changed, or copied/i);
});

test('API documentation records idempotency and reversible archive behaviour', () => {
  assert.match(api, /idempotency_key/);
  assert.match(api, /Soft-archives a post/i);
  assert.match(api, /no hard deletion occurs/i);
});

test('API documentation distinguishes simulated webhook runs from external HTTP authentication', () => {
  assert.match(api, /Do not treat simulated webhook executions as that evidence/i);
  assert.match(api, /external HTTP authentication test/);
});
