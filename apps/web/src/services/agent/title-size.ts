/** Size for an AI-made title that has no size of its own: easy to read on a phone, and long lines still fit. */
export function readableTitleSize(text: string, settings: { width: number; height: number }): number {
  const longest = Math.max(1, ...text.split("\n").map((line) => line.length));
  const wanted = Math.min(settings.width, settings.height) * (96 / 1080);
  const fits = (settings.width * 0.86) / (longest * 0.6);
  return Math.round(Math.max(wanted / 2, Math.min(wanted, fits)));
}

export function withReadableTitleSize<T extends object>(text: string, style: T | undefined, settings: { width: number; height: number }): T {
  return { fontSize: readableTitleSize(text, settings), ...style } as T;
}
