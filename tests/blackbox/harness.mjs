import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const NEXT_BIN = fileURLToPath(new URL("../../node_modules/next/dist/bin/next", import.meta.url));
const PROJECT_ROOT = fileURLToPath(new URL("../..", import.meta.url));

async function waitForServer(baseUrl, timeoutMs = 90000) {
  const startedAt = Date.now();
  let lastError;

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(baseUrl, { redirect: "manual" });
      if (response.status < 500) return;
    } catch (error) {
      lastError = error;
    }
    await delay(1000);
  }

  throw new Error(
    `Server tidak siap dalam ${timeoutMs}ms: ${lastError instanceof Error ? lastError.message : "unknown"}`,
  );
}

/**
 * Menjalankan `next start` sebagai proses terpisah (blackbox: aplikasi hanya
 * diakses lewat HTTP, bukan import modul internal).
 */
export async function startServer(port = 3100) {
  const child = spawn(process.execPath, [NEXT_BIN, "start", "-p", String(port)], {
    cwd: PROJECT_ROOT,
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await waitForServer(baseUrl);
  } catch (error) {
    child.kill();
    throw new Error(`${error instanceof Error ? error.message : error}\n${output}`);
  }

  return {
    baseUrl,
    async stop() {
      if (process.platform === "win32") {
        await new Promise((resolve) => {
          const killer = spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
            stdio: "ignore",
            windowsHide: true,
          });
          killer.on("exit", resolve);
          killer.on("error", resolve);
        });
      } else {
        child.kill("SIGTERM");
      }
    },
    getOutput() {
      return output;
    },
  };
}

export async function resolveBaseUrl(port = 3100) {
  if (process.env.BASE_URL) {
    return {
      baseUrl: process.env.BASE_URL.replace(/\/$/, ""),
      async stop() {},
    };
  }
  return startServer(port);
}
