'use strict';
const http = require('node:http');

function createServer() {
  return http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const send = (status, body) => {
      res.statusCode = status;
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(body));
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return send(405, { error: 'Method not allowed' });
    }
    const path = (req.url || '').split('?')[0];
    if (path === '/health') return send(200, { status: 'ok' });
    if (path === '/') return send(200, {
      service: 'Granny and Buddy Automation',
      mode: 'approval-only-offline',
      publishing: 'disabled',
      configuredIntegrations: [],
      offlineWorkflow: 'draft-approve-export'
    });
    return send(404, { error: 'Not found' });
  });
}

function start(env = process.env) {
  const value = env.PORT ?? '3000';
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  const host = env.HOST || '127.0.0.1';
  const server = createServer();
  server.listen(Number(value), host, () =>
    console.log('Granny and Buddy foundation is listening; publishing disabled.'));
  const stop = () => server.close(() => process.exit(0));
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  return server;
}

if (require.main === module) {
  try {
    const server = start();
    server.on('error', err => {
      console.error('Unable to start server:', err.code || 'startup failure');
      process.exitCode = 1;
    });
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

module.exports = { createServer, start };
