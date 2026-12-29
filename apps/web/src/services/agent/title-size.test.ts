import { describe, expect, it } from "vitest";
import { readableTitleSize, withReadableTitleSize } from "./title-size";

const vertical = { width: 1080, height: 1920 };

describe("AI title size", () => {
  it("is readable on vertical and wide videos", () => {
    expect(readableTitleSize("My first Zip", vertical)).toBe(96);
    expect(readableTitleSize("My first Zip Cut", { width: 1920, height: 1080 })).toBe(96);
  });
  it("shrinks long lines, but never below half", () => {
    expect(readableTitleSize("Three edits I make every time", vertical)).toBeLessThan(60);
    expect(readableTitleSize("x".repeat(200), vertical)).toBe(48);
  });
  it("keeps a size the AI chose", () => {
    expect(withReadableTitleSize("Hi", { fontSize: 40, color: "#fff" }, vertical)).toEqual({ fontSize: 40, color: "#fff" });
    expect(withReadableTitleSize("Hi", undefined, vertical)).toEqual({ fontSize: 96 });
  });
});
