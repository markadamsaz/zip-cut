import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

interface Problem { type: string; source: string; message: string; stack?: string; context?: unknown }

const MAX_BYTES = 1_000_000;

/** Writes a problem to errors.log in the app's own folder. It stays on this computer. */
export function logError(problem: Problem): void {
  try {
    const file = path.join(app.getPath("userData"), "errors.log");
    if (fs.existsSync(file) && fs.statSync(file).size > MAX_BYTES) fs.renameSync(file, `${file}.old`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, `${JSON.stringify({ when: new Date().toISOString(), version: app.getVersion(), ...problem, message: problem.message.slice(0, 8000), stack: problem.stack?.slice(0, 16000) })}\n`, { mode: 0o600 });
  } catch {
    // Logging must never make a problem worse.
  }
}

const describe = (value: unknown): { message: string; stack?: string } =>
  value instanceof Error ? { message: value.message || value.name, stack: value.stack } : { message: String(value) };

export function initErrorLog(): void {
  process.on("uncaughtException", (error) => {
    console.error("[main] uncaughtException:", error);
    logError({ type: "uncaughtException", source: "main", ...describe(error) });
  });
  process.on("unhandledRejection", (reason) => {
    console.error("[main] unhandledRejection:", reason);
    logError({ type: "unhandledRejection", source: "main", ...describe(reason) });
  });
  app.on("render-process-gone", (_event, _contents, details) =>
    logError({ type: "render-process-gone", source: "renderer", message: `${details.reason} (${details.exitCode})` }));
  app.on("child-process-gone", (_event, details) =>
    logError({ type: "child-process-gone", source: details.type, message: `${details.reason} (${details.exitCode})` }));
}
