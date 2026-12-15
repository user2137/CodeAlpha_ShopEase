import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

function startProcess(name, args) {
  const child = spawn(npmCmd, args, {
    stdio: 'inherit',
    shell: isWindows,
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

console.log('Starting ShopEase backend (port 5000) and frontend (port 5173)...');
const backend = startProcess('backend', ['--prefix', 'backend', 'run', 'dev']);
const frontend = startProcess('frontend', ['--prefix', 'frontend', 'run', 'dev']);

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
