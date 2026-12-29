import type { TextStyle } from "@openreel/core";

/** Vertical videos: above the buttons and caption text TikTok, Reels and Shorts lay over the bottom. */
export const VERTICAL_CAPTION_Y = 0.7;

/** The authored caption samples, scaled to the short side of the video so vertical captions fit its width. */
export function getReferenceCaptionStyle(preset: string, frameWidth: number, frameHeight: number): Partial<TextStyle> | undefined {
  const fontSize = Math.max(12, Math.min(frameWidth, frameHeight) * (frameHeight > frameWidth ? 80 : 96) / 1080);
  const base = { fontFamily: "Inter", fontSize, color: "#ffffff", backgroundColor: "transparent" };
  switch (preset) {
    case "default": return { ...base, fontWeight: 600, backgroundColor: "rgba(0, 0, 0, 0.75)" };
    case "pop-words": return { ...base, fontWeight: 800, color: "#111111", backgroundColor: "#f5d547" };
    case "bold": return { ...base, fontWeight: 900, strokeColor: "#000000", strokeWidth: fontSize / 9 };
    case "minimal": return { ...base, fontWeight: 500 };
    case "modern": return { ...base, fontFamily: "Helvetica Neue", fontWeight: 700, backgroundColor: "rgba(0, 0, 0, 0.5)" };
    case "cinematic": return { ...base, fontFamily: "Georgia", fontWeight: 700, color: "#f0f0f0" };
    default: return undefined;
  }
}
