const { spawn } = require('node:child_process');
const path = require('node:path');

const rootDir = __dirname;
const frontendDir = path.join(rootDir, 'frontend');
const viteBin = path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js');
const frontendOnly = process.argv.includes('--frontend-only');

const children = [];

function startProcess(label, command, args, cwd) {
  const proc = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    env: process.env,
  });

  proc.on('exit', (code, signal) => {
    if (signal !== 'SIGTERM' && signal !== 'SIGINT') {
      console.log(`[${label}] berhenti dengan kode ${code ?? 0}`);
    }
  });

  children.push(proc);
  return proc;
}

function shutdown() {
  for (const proc of children) {
    if (!proc.killed) {
      proc.kill('SIGTERM');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

if (!frontendOnly) {
  console.log('[backend] Menjalankan Express API di http://localhost:3000 ...');
  startProcess('backend', process.execPath, [path.join(rootDir, 'app.js')], rootDir);
}

console.log('[frontend] Menjalankan Vite di http://localhost:5173 ...');
startProcess('frontend', process.execPath, [viteBin], frontendDir);
