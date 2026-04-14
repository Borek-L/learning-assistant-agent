const { spawn } = require('child_process');
const path = require('path');
const http = require('http');
const { app } = require('electron');

let backendProcess = null;
const BACKEND_PORT = 8000;
const HEALTH_URL = `http://127.0.0.1:${BACKEND_PORT}/api/health`;

function findPythonPath() {
  // Try the project's virtual environment first
  const projectRoot = app.isPackaged
    ? path.join(process.resourcesPath)
    : path.join(__dirname, '..', '..', '..');

  const venvPython = path.join(projectRoot, 'venv', 'Scripts', 'python.exe');

  // Fallback paths
  const candidates = [
    venvPython,
    'python',
    'python3',
  ];

  return candidates;
}

function checkHealth() {
  return new Promise((resolve) => {
    http.get(HEALTH_URL, (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => {
      resolve(false);
    });
  });
}

async function waitForReady(timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await checkHealth()) return true;
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error('Backend startup timeout');
}

async function startBackend() {
  // Check if backend is already running
  if (await checkHealth()) {
    console.log('Backend is already running');
    return;
  }

  const backendDir = app.isPackaged
    ? path.join(process.resourcesPath, 'backend')
    : path.join(__dirname, '..', 'backend');

  const pythonCandidates = findPythonPath();

  for (const pythonPath of pythonCandidates) {
    try {
      backendProcess = spawn(
        pythonPath,
        ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', String(BACKEND_PORT)],
        {
          cwd: backendDir,
          env: { ...process.env },
          stdio: ['pipe', 'pipe', 'pipe'],
          shell: false,
        }
      );

      backendProcess.stdout.on('data', (data) => {
        console.log(`[Backend] ${data.toString().trim()}`);
      });

      backendProcess.stderr.on('data', (data) => {
        console.error(`[Backend] ${data.toString().trim()}`);
      });

      backendProcess.on('error', (err) => {
        console.error(`Backend process error: ${err.message}`);
      });

      backendProcess.on('exit', (code) => {
        console.log(`Backend exited with code ${code}`);
        backendProcess = null;
      });

      await waitForReady();
      console.log(`Backend started with: ${pythonPath}`);
      return;
    } catch {
      if (backendProcess) {
        backendProcess.kill();
        backendProcess = null;
      }
      continue;
    }
  }

  throw new Error('Could not start backend with any Python path');
}

function stopBackend() {
  if (backendProcess) {
    console.log('Stopping backend...');
    backendProcess.kill('SIGTERM');
    setTimeout(() => {
      if (backendProcess) {
        backendProcess.kill('SIGKILL');
      }
    }, 3000);
    backendProcess = null;
  }
}

module.exports = { startBackend, stopBackend };
