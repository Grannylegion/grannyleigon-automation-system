'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer, start } = require('../server.js');
const server = createServer();
let url;
before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  url = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise(resolve => server.close(resolve)));
test('health check returns healthy JSON without caching', async () => {
  const r = await fetch(url + '/health');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await r.json(), {status:'ok'});
});
test('status confirms publishing and integrations are disabled', async () => {
  const r = await fetch(url + '/');
  assert.equal(r.status, 200);
  const data = await r.json();
  assert.equal(data.mode, 'approval-only-offline');
  assert.equal(data.publishing, 'disabled');
  assert.deepEqual(data.configuredIntegrations, []);
});
test('HEAD works without a response body', async () => {
  const r = await fetch(url + '/health', {method:'HEAD'});
  assert.equal(r.status, 200);
  assert.equal(await r.text(), '');
});
test('unknown paths return 404', async () => {
  assert.equal((await fetch(url + '/missing')).status, 404);
});
test('write requests cannot publish or trigger automation', async () => {
  const r = await fetch(url + '/publish', {method:'POST',body:'test'});
  assert.equal(r.status,405);
  assert.equal(r.headers.get('allow'),'GET, HEAD');
});
test('invalid ports fail before starting', () => {
  for (const PORT of ['0','-1','abc','65536','1.5']) assert.throws(() => start({PORT}), /PORT must/);
});
