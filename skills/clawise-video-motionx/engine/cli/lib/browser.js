// Finding a browser to drive: the Chrome the user already has; nothing is downloaded.
//   1. MOTIONX_CHROME (a path)
//   2. an installed Chrome / Chromium / Edge / Brave
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// `%LOCALAPPDATA%` is where a per-user Chrome on Windows lands, so the env is read here rather than
// baked into a constant: a user-level install needs no administrator rights and is very common.
const APPS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
  '/snap/bin/chromium',
];

const WIN_APPS = [
  ['LOCALAPPDATA', 'Google\\Chrome\\Application\\chrome.exe'],
  ['LOCALAPPDATA', 'Chromium\\Application\\chrome.exe'],
  ['LOCALAPPDATA', 'Microsoft\\Edge\\Application\\msedge.exe'],
  ['LOCALAPPDATA', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'],
  ['PROGRAMFILES', 'Google\\Chrome\\Application\\chrome.exe'],
  ['PROGRAMFILES(X86)', 'Google\\Chrome\\Application\\chrome.exe'],
  ['PROGRAMFILES', 'Microsoft\\Edge\\Application\\msedge.exe'],
  ['PROGRAMFILES(X86)', 'Microsoft\\Edge\\Application\\msedge.exe'],
  ['PROGRAMFILES', 'Chromium\\Application\\chrome.exe'],
  ['PROGRAMFILES', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'],
  ['PROGRAMFILES(X86)', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'],
];

// Where a browser would be looked for, in order, with what was found. `env` and `apps` are injectable for tests.
export function chromeCandidates({ env = process.env, apps = APPS } = {}) {
  const list = [];
  if (env.MOTIONX_CHROME) list.push({ source: 'MOTIONX_CHROME', path: env.MOTIONX_CHROME });
  for (const p of apps) list.push({ source: 'installed', path: p });
  if (process.platform === 'win32') {
    for (const [variable, rest] of WIN_APPS) {
      const base = env[variable];
      if (base) list.push({ source: 'installed', path: join(base, rest) });
    }
  }
  return list;
}

export function findChrome(opts) {
  return chromeCandidates(opts).find((c) => existsSync(c.path))?.path || null;
}

export function chromeVersion(exe) {
  // chrome.exe ignores --version and would open a window; Windows reports the build from the file instead.
  if (process.platform === 'win32') {
    const r = spawnSync('powershell', ['-NoProfile', '-Command', `(Get-Item -LiteralPath '${String(exe).replace(/'/g, "''")}').VersionInfo.ProductVersion`], { encoding: 'utf8', timeout: 10_000 });
    return /(\d+\.\d+\.\d+\.\d+)/.exec(r.stdout || '')?.[1] || null;
  }
  const r = spawnSync(exe, ['--version'], { encoding: 'utf8', timeout: 10_000 });
  return /(\d+\.\d+\.\d+\.\d+)/.exec(r.stdout || '')?.[1] || null;
}

export const NO_CHROME = 'no Chrome found — install Google Chrome (or Chromium / Edge), or set MOTIONX_CHROME to a browser executable';
