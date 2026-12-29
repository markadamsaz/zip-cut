import { describe, expect, it } from "vitest";
import { CAPTION_STYLE_PRESETS } from "./useAutoCaptions";
import { getReferenceCaptionStyle } from "./reference-caption-style";

describe("caption sizes", () => {
  it("fits vertical videos instead of growing with their height", () => {
    expect(getReferenceCaptionStyle("pop-words", 1080, 1920)?.fontSize).toBe(80);
    expect(getReferenceCaptionStyle("pop-words", 1920, 1080)?.fontSize).toBe(96);
    expect(getReferenceCaptionStyle("pop-words", 2160, 3840)?.fontSize).toBe(160);
  });

  it("gives every style on offer a readable size", () => {
    for (const style of CAPTION_STYLE_PRESETS) expect(getReferenceCaptionStyle(style, 1080, 1920)?.fontSize, style).toBe(80);
  });
});
