import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Membaca .env tanpa dependensi tambahan. Nilai hanya dipakai untuk memastikan
 * tidak ada secret yang bocor ke bundle client.
 */
export function readEnv(path = ".env") {
  const env = {};
  let raw;

  try {
    raw = readFileSync(path, "utf8");
  } catch {
    return env;
  }

  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    env[key] = rawValue.replace(/^["']|["']$/g, "");
  }

  return env;
}

export function walkFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

export function assertTextAbsent(files, needles) {
  const leaks = [];
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const needle of needles) {
      if (needle && content.includes(needle)) {
        leaks.push({ file, needle });
      }
    }
  }
  return leaks;
}
