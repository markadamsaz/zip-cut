import { describe, expect, it } from "vitest";
import { nextClipStart } from "./next-clip-start";

const a = { startTime: 0, duration: 6 };

describe("nextClipStart", () => {
  it("uses the playhead when there is room", () => {
    expect(nextClipStart([], 2, 6)).toBe(2);
    expect(nextClipStart([a], 6, 6)).toBe(6);
    expect(nextClipStart([a, { startTime: 12, duration: 4 }], 6, 6)).toBe(6);
  });
  it("goes after the last clip instead of covering one", () => {
    expect(nextClipStart([a], 0, 6)).toBe(6);
    expect(nextClipStart([a, { startTime: 6, duration: 4 }], 3, 2)).toBe(10);
    expect(nextClipStart([a, { startTime: 8, duration: 4 }], 6, 6)).toBe(12);
  });
});
