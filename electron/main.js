const { app, BrowserWindow } = require("electron");
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const STUDIO_PORT = Number(process.env.STUDIO_PORT || 8765);
const STUDIO_URL = `http://127.0.0.1:${STUDIO_PORT}`;
let serverProcess = null;
let mainWindow = null;

function startPythonServer() {
  const serverScript = path.join(__dirname, "..", "server.py");
  const candidates = process.platform === "win32" ? ["py", "python"] : ["python3", "python"];

  for (const cmd of candidates) {
    try {
      const child = spawn(cmd, [serverScript], {
        cwd: path.join(__dirname, ".."),
        env: { ...process.env, STUDIO_PORT: String(STUDIO_PORT) },
        stdio: "pipe",
      });
      child.stdout.on("data", (chunk) => process.stdout.write(`[server] ${chunk}`));
      child.stderr.on("data", (chunk) => process.stderr.write(`[server] ${chunk}`));
      return child;
    } catch (_err) {
      // Try next Python launcher candidate.
    }
  }
  throw new Error("Could not launch Python local server.");
}

function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const ping = () => {
      http
        .get(`${url}/api/info`, (res) => {
          res.resume();
          if (res.statusCode === 200) {
            resolve();
          } else if (Date.now() - start >= timeoutMs) {
            reject(new Error(`Server responded with status ${res.statusCode}`));
          } else {
            setTimeout(ping, 250);
          }
        })
        .on("error", () => {
          if (Date.now() - start >= timeoutMs) {
            reject(new Error("Timed out waiting for Python server"));
          } else {
            setTimeout(ping, 250);
          }
        });
    };
    ping();
  });
}

function createWindow() {
  const winOpts = {
    width: 1540,
    height: 940,
    minWidth: 1120,
    minHeight: 740,
    backgroundColor: "#0b090a",
    icon: path.join(__dirname, "..", "public", "assets", "leonardo-crest.png"),
    title: "Leonardo Studio",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
  };

  if (process.platform === "win32") {
    winOpts.backgroundMaterial = "mica";
    winOpts.titleBarStyle = "hidden";
    winOpts.titleBarOverlay = {
      color: "#0b090a",
      symbolColor: "#c9a24d",
      height: 38,
    };
  }

  mainWindow = new BrowserWindow(winOpts);
  mainWindow.loadURL(STUDIO_URL);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function stopServer() {
  if (serverProcess && !serverProcess.killed) {
    try {
      serverProcess.kill();
    } catch (_err) {
      // Ignore cleanup errors on shutdown.
    }
    serverProcess = null;
  }
}

app.whenReady().then(async () => {
  try {
    serverProcess = startPythonServer();
    await waitForServer(STUDIO_URL);
    createWindow();
  } catch (err) {
    console.error("Failed to start Leonardo Studio:", err);
    stopServer();
    app.quit();
  }
});

app.on("window-all-closed", () => {
  stopServer();
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  stopServer();
});
