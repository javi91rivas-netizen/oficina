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
test('scheduled posts require a valid date and known editorial state', () => {
  assert.ok(rules.validatePost({title:'Test',platform:'Instagram',status:'scheduled'}).some(x=>x.includes('necesita fecha')));
  assert.ok(rules.validatePost({title:'Test',platform:'Instagram',status:'scheduled',date:'not-a-date'}).some(x=>x.includes('no es válida')));
  assert.ok(rules.validatePost({title:'Test',platform:'Instagram',status:'mystery'}).some(x=>x.includes('Estado editorial')));
  assert.equal(rules.validatePost({title:'Test',platform:'Instagram',status:'scheduled',date:'2026-12-21T10:00'}).length,0);
});
test('state transitions require CEO approval before scheduling', () => {
  assert.equal(rules.canTransition('draft','approval'), true);
  assert.equal(rules.canTransition('draft','scheduled'), false);
  assert.equal(rules.canTransition('approved','scheduled'), true);
  assert.equal(rules.canTransition('failed','scheduled'), true);
});
test('imports valid backup records without overwriting existing IDs', () => {
  const current=[{id:'same',title:'Keep',platform:'Instagram',status:'draft'}];
  const backup={items:[
    {id:'same',title:'Overwrite attempt',platform:'TikTok',status:'draft'},
    {id:'new',title:'Imported',platform:'YouTube',status:'draft',copy:'hello',unexpectedSecret:'discard'}
  ]};
  const result=rules.mergeBackup(current,backup);
  assert.equal(result.imported,1);
  assert.equal(result.skipped,1);
  assert.equal(result.items[0].title,'Keep');
  assert.equal(result.items[1].id,'new');
  assert.equal('unexpectedSecret' in result.items[1],false);
});
test('rejects malformed backup structures', () => {
  assert.throws(()=>rules.mergeBackup([], '{bad json'));
  assert.throws(()=>rules.mergeBackup([], {posts:[]}));
});
test('backup import rejects invalid dates, overlong copy and scheduled items without date', () => {
  const result=rules.mergeBackup([], {items:[
    {id:'bad-date',title:'Bad date',platform:'Instagram',status:'draft',date:'not-a-date'},
    {id:'long-copy',title:'Long copy',platform:'Instagram',status:'draft',copy:'x'.repeat(2201)},
    {id:'valid',title:'Valid draft',platform:'TikTok',status:'draft',copy:'hello'}
  ]});
  assert.equal(result.imported,1);
  assert.equal(result.skipped,2);
  assert.equal(result.items[0].id,'valid');
});
test('backup import cannot fabricate an externally published state', () => {
  const result=rules.mergeBackup([], {items:[
    {id:'published-claim',title:'Unverified',platform:'Instagram',status:'published',copy:'hello'},
    {id:'approved-item',title:'Approved',platform:'Instagram',status:'approved',copy:'hello'},
    {id:'scheduled-item',title:'Scheduled',platform:'TikTok',status:'scheduled',date:'2026-12-21T10:00:00Z',copy:'hello'},
    {id:'draft-item',title:'Draft',platform:'YouTube',status:'draft',copy:'hello'}
  ]});
  assert.equal(result.imported,1);
  assert.equal(result.skipped,3);
  assert.equal(result.items[0].id,'draft-item');
  assert.equal(result.items[0].status,'draft');
});

test('transitionPost enforces approval and requires date before scheduling', () => {
  const draft={id:'p1',title:'Test',platform:'Instagram',status:'draft',date:'2026-12-21T10:00'};
  assert.throws(()=>rules.transitionPost(draft,'scheduled'), /Transición editorial no permitida/);
  const submitted=rules.transitionPost(draft,'approval',{now:'2026-12-20T05:00:00Z'});
  const approved=rules.transitionPost(submitted,'approved',{now:'2026-12-20T05:01:00Z'});
  assert.equal(rules.transitionPost(approved,'scheduled',{now:'2026-12-20T05:02:00Z'}).status,'scheduled');
  assert.throws(()=>rules.transitionPost({...approved,date:''},'scheduled'), /fecha válida/);
});
test('transitionPost refuses an unverified published state', () => {
  const scheduled={id:'p2',title:'Test',platform:'TikTok',status:'scheduled',date:'2026-12-21T10:00'};
  assert.throws(()=>rules.transitionPost(scheduled,'published'), /confirmación externa verificable/);
  assert.throws(()=>rules.transitionPost(scheduled,'published',{externalConfirmation:true}), /ID devuelto por la plataforma/);
  const published=rules.transitionPost(scheduled,'published',{externalConfirmation:true,platformPostId:'yt-video-123',now:'2026-12-21T10:01:00Z'});
  assert.equal(published.status,'published');
  assert.equal(published.platformPostId,'yt-video-123');
});
test('failed transition records an error and safe retry clears it', () => {
  const scheduled={id:'p3',title:'Retry test',platform:'YouTube',status:'scheduled',date:'2026-12-21T12:00'};
  const failed=rules.transitionPost(scheduled,'failed',{error:'Temporary API timeout',now:'2026-12-20T07:00:00Z'});
  assert.equal(failed.status,'failed');
  assert.equal(failed.lastError,'Temporary API timeout');
  assert.equal(failed.updated,'2026-12-20T07:00:00Z');
  const retried=rules.transitionPost(failed,'scheduled',{now:'2026-12-20T07:05:00Z'});
  assert.equal(retried.status,'scheduled');
  assert.equal(retried.lastError,null);
});
