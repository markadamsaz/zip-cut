import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("electron", () => ({ app: { getPath: () => "/tmp" }, BrowserWindow: class {}, ipcMain: { handle: vi.fn() }, shell: {}, systemPreferences: {}, safeStorage: {} }));
import { isAgreed, looksLikeKey, mayOpen, termsVersion } from "../src/main/zip";
import { requireTerms } from "../src/main/ipc";

const legal = (name: string) => readFileSync(path.join(__dirname, "../../web/public/legal", name), "utf8");

describe("terms lock", () => {
  it("reads the version from the real terms, and the privacy policy has the same one", () => {
    expect(termsVersion(legal("terms.md"))).toMatch(/^\d{4}-\d\d-\d\d\.\d+$/);
    expect(termsVersion(legal("privacy.md"))).toBe(termsVersion(legal("terms.md")));
  });
  it("asks again when the version changes, and stays locked without terms", () => {
    const saved = { agreed: { version: "1", when: "" } };
    expect(isAgreed(saved, "1")).toBe(true);
    expect(isAgreed(saved, "2")).toBe(false);
    expect(isAgreed(saved, null)).toBe(false);
    expect(isAgreed({}, "1")).toBe(false);
  });
  it("refuses everything until they are agreed to", () => expect(() => requireTerms()).toThrow(/terms/));
  it("guards every request from a window, except closing and resizing it", () => {
    for (const file of ["index.ts", "linked-comp-windows.ts"]) {
      const source = readFileSync(path.join(__dirname, "../src/main", file), "utf8");
      for (const call of source.split("ipcMain.handle(").slice(1)) {
        if (/^CHANNELS\.window/.test(call)) continue;
        expect(call.slice(0, 260), `${file}: ${call.slice(0, 60)}`).toContain("requireTerms()");
      }
    }
  });
});

describe("what the intro may open and save", () => {
  it("only opens the sites it links to", () => {
    expect(mayOpen("https://openrouter.ai/keys")).toBe(true);
    expect(mayOpen("https://markadamsaz.com")).toBe(true);
    for (const bad of ["http://openrouter.ai", "https://openrouter.ai.evil.com", "file:///etc/passwd", "nope"]) expect(mayOpen(bad)).toBe(false);
  });
  it("spots something that is not an OpenRouter key", () => {
    expect(looksLikeKey(`sk-or-v1-${"a".repeat(40)}`)).toBe(true);
    expect(looksLikeKey("sk-abc")).toBe(false);
    expect(looksLikeKey(`sk-or-${"a".repeat(20)}\nx`)).toBe(false);
  });
});
