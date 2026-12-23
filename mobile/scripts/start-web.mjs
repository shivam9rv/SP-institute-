import { spawn } from 'node:child_process';

const proxy = spawn(process.execPath, ['scripts/web-proxy.mjs'], { stdio: 'inherit' });
const expo = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['expo', 'start', '--web', '--port', '8081'],
  {
    stdio: 'inherit',
    env: { ...process.env, EXPO_PUBLIC_API_BASE: 'http://127.0.0.1:8090' },
  },
);

function shutdown() {
  proxy.kill('SIGTERM');
  expo.kill('SIGTERM');
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
expo.on('exit', (code) => {
  proxy.kill('SIGTERM');
  process.exit(code ?? 0);
});
