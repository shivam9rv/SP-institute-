import http from 'node:http';
import https from 'node:https';

const TARGET = process.env.SPIT_API_TARGET ?? 'https://api-production-69cead58.up.railway.app';
const PORT = Number(process.env.SPIT_PROXY_PORT ?? 8090);
const target = new URL(TARGET);

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const headers = { ...req.headers, host: target.host };
  delete headers.origin;
  delete headers.referer;

  const proxy = https.request(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || 443,
      path: req.url,
      method: req.method,
      headers,
    },
    (upstream) => {
      res.writeHead(upstream.statusCode ?? 502, upstream.headers);
      upstream.pipe(res);
    },
  );
  proxy.on('error', (error) => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: { message: error.message } }));
  });
  req.pipe(proxy);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`SP Institute web proxy http://127.0.0.1:${PORT} -> ${TARGET}`);
});
