import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

function probe(port, host) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen({ port, host }, () => {
      const available = server.address().port;
      server.close(() => resolve(available));
    });
  });
}

async function availablePort(preferred, host) {
  if (![3000, 8888].includes(preferred)) {
    try {
      return await probe(preferred, host);
    } catch (error) {
      if (error.code !== 'EADDRINUSE') {
        throw error;
      }
    }
  }

  const fallback = await probe(0, host);
  console.warn(`Port ${preferred} is unavailable. Using ${fallback}.`);

  return fallback;
}

const [action, ...args] = process.argv.slice(2);
const testing = action === 'test';
const host = '127.0.0.1';

if (testing) {
  if (!process.env.PLAYWRIGHT_BASE_URL) {
    process.env.PLAYWRIGHT_PORT = String(
      await availablePort(Number(process.env.PLAYWRIGHT_PORT ?? 4173), host)
    );
  }
} else {
  const index = args.findIndex((arg) => arg === '--port' || arg === '-p');
  const requested = index === -1 ? process.env.PORT : args.splice(index, 2)[1];

  const hostname = args.findIndex(
    (arg) => arg === '--hostname' || arg === '-H'
  );

  const address = hostname === -1 ? host : args[hostname + 1];
  const port = await availablePort(Number(requested ?? 4374), address);

  if (hostname === -1) {
    args.push('--hostname', host);
  }

  args.push('--port', String(port));
}

const child = spawn(testing ? 'playwright' : 'next', [action, ...args], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.on('SIGINT', () => child.kill('SIGINT'));

process.on('SIGTERM', () => child.kill('SIGTERM'));

child.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
});
