/**
 * Zip Cut's own part: the terms lock and Zip's intro window.
 *
 * Until the current terms are agreed to, no editor window is made, the agent server and the watch
 * folders stay off, and every request from a window is refused (see `requireTerms` in ipc/index.ts).
 */
import { app, BrowserWindow, ipcMain, shell, systemPreferences } from "electron";
import fs from "node:fs";
import path from "node:path";
import { getKeyStore } from "./ipc/keychain";
import { installNavigationGuard } from "./nav-guard";

const ORIGIN = "app://openreel";
const INTRO_URL = `${ORIGIN}/welcome/welcome.html`;
const OPENROUTER = "https://openrouter.ai/api/v1";
/** Same entry the editor's own "Remember on this device" uses, so the two never disagree. */
const AI_KEY = "ai-connection-key";
const MIC_SETTINGS = "x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone";
const DOCS = ["terms", "privacy", "credits"] as const;
type Doc = (typeof DOCS)[number];

interface Saved { agreed?: { version: string; when: string }; at?: string | null; finished?: boolean }

const file = (): string => path.join(app.getPath("userData"), "zip.json");

export function readSaved(from = file()): Saved {
  try {
    const value: unknown = JSON.parse(fs.readFileSync(from, "utf8"));
    return value && typeof value === "object" ? (value as Saved) : {};
  } catch {
    return {};
  }
}

function save(patch: Partial<Saved>): void {
  const next = JSON.stringify({ ...readSaved(), ...patch });
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(`${file()}.tmp`, next, { mode: 0o600 });
  fs.renameSync(`${file()}.tmp`, file());
}

/** The version line in terms.md. A new version means everyone is asked again. */
export function termsVersion(terms: string): string | null {
  return terms.match(/^Version (\S+)/m)?.[1] ?? null;
}

export function isAgreed(saved: Saved, version: string | null): boolean {
  return version !== null && saved.agreed?.version === version;
}

let version: string | null = null;
let agreed = false;

export function loadTerms(rendererRoot: string): void {
  try {
    version = termsVersion(fs.readFileSync(path.join(rendererRoot, "legal", "terms.md"), "utf8"));
  } catch {
    version = null; // No terms to agree to: stay locked.
  }
  agreed = isAgreed(readSaved(), version);
}

export const hasAgreed = (): boolean => agreed;
/** The editor may open: agreed, and the intro was finished or skipped once. */
export const introDone = (): boolean => agreed && readSaved().finished === true;

/** Only pages the intro and the terms really link to. */
export function mayOpen(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && ["openrouter.ai", "markadamsaz.com", "www.markadamsaz.com", "github.com"].includes(url.hostname);
  } catch {
    return false;
  }
}

export function looksLikeKey(key: string): boolean {
  return /^sk-or-[\x21-\x7e]{10,300}$/.test(key);
}

async function openRouter(where: string, key?: string): Promise<Response> {
  try {
    return await fetch(`${OPENROUTER}/${where}`, {
      headers: key ? { Authorization: `Bearer ${key}` } : {},
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error("Couldn't reach OpenRouter. Check your internet.");
  }
}

/** Checks the key with OpenRouter, then saves it. Returns the problem in plain words, or "". */
async function saveKey(raw: string): Promise<string> {
  const key = raw.trim();
  if (!looksLikeKey(key)) return "That doesn't look like an OpenRouter key. It starts with sk-or-.";
  try {
    const reply = await openRouter("key", key);
    if (reply.status === 401 || reply.status === 403) return "OpenRouter says that key doesn't work. Copy it again.";
    if (!reply.ok) return `OpenRouter had a problem (${reply.status}). Try again.`;
    await getKeyStore().set(AI_KEY, key);
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : "That didn't work. Try again.";
  }
}

let micAnswer: "on" | "off" | null = null;
function mic(): "on" | "off" | "ask" {
  if (process.platform !== "darwin") return "on";
  const status = systemPreferences.getMediaAccessStatus("microphone");
  if (status === "granted" || micAnswer === "on") return "on";
  return status === "not-determined" && micAnswer === null ? "ask" : "off";
}

async function allowMic(): Promise<void> {
  const before = mic();
  // After a no, the Mac answers without asking again, so this also notices a switch turned on in System Settings.
  micAnswer = (await systemPreferences.askForMediaAccess("microphone")) ? "on" : "off";
  if (before === "off" && micAnswer === "off") await shell.openExternal(MIC_SETTINGS);
}

const windows: { intro: BrowserWindow | null; doc: BrowserWindow | null } = { intro: null, doc: null };
let openEditor: () => void = () => undefined;

function zipWindow(url: string, size: { width: number; height: number; minWidth: number; minHeight: number }, background: string): BrowserWindow {
  const win = new BrowserWindow({
    ...size,
    show: false,
    backgroundColor: background,
    titleBarStyle: "hiddenInset",
    fullscreenable: false,
    webPreferences: { preload: path.join(__dirname, "../preload/zip.js"), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  installNavigationGuard(win, INTRO_URL);
  win.once("ready-to-show", () => win.show());
  void win.loadURL(url);
  return win;
}

export function showIntro(): void {
  if (windows.intro && !windows.intro.isDestroyed()) {
    if (windows.intro.isMinimized()) windows.intro.restore();
    windows.intro.show();
    return windows.intro.focus();
  }
  if (introDone()) save({ at: null }); // Watching it again starts from the top.
  const win = zipWindow(INTRO_URL, { width: 1080, height: 740, minWidth: 940, minHeight: 680 }, "#2563eb");
  windows.intro = win;
  win.on("closed", () => { windows.intro = null; });
}

/** Zip's own windows are never the editor. */
export const isZipWindow = (win: BrowserWindow): boolean => win === windows.intro || win === windows.doc;

export function showDoc(doc: Doc): void {
  windows.doc?.close();
  const win = zipWindow(`${ORIGIN}/legal/read.html?doc=${doc}`, { width: 760, height: 720, minWidth: 420, minHeight: 400 }, "#ffffff");
  windows.doc = win;
  win.on("closed", () => { if (windows.doc === win) windows.doc = null; });
}

async function answer(act: string, value: string): Promise<unknown> {
  switch (act) {
    case "state": {
      const key = agreed && !!(await getKeyStore().get(AI_KEY).catch(() => null));
      return { agreed, version, at: readSaved().at ?? null, key, mic: mic() };
    }
    case "at": return save({ at: value });
    case "read": return DOCS.includes(value as Doc) ? showDoc(value as Doc) : undefined;
    case "open": return mayOpen(value) ? shell.openExternal(value) : undefined;
    case "agree":
      if (!version || value !== version) throw new Error("Those are not the current terms.");
      save({ agreed: { version, when: new Date().toISOString() } });
      agreed = true;
      return;
  }
  if (!agreed) throw new Error("Agree to the Zip Cut terms first.");
  switch (act) {
    case "key": return saveKey(value);
    case "models": {
      const reply = await openRouter("models");
      if (!reply.ok) throw new Error("Couldn't get the list.");
      return reply.text();
    }
    case "mic": return allowMic();
    case "intro": return showIntro();
    case "finish":
      save({ finished: true, at: null });
      openEditor();
      windows.intro?.close();
      return;
  }
  return undefined;
}

/** Registers what the intro and Settings can ask for. `open` shows the editor once the intro is done. */
export function registerZip(open: () => void): void {
  openEditor = open;
  ipcMain.handle("zip:ask", (event, act: unknown, value: unknown) => {
    if (!event.senderFrame?.url.startsWith(`${ORIGIN}/`)) throw new Error("Not allowed.");
    return answer(String(act), typeof value === "string" ? value : "");
  });
}
