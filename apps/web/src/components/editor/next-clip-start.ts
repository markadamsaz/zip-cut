/** Where "Add to timeline" puts a clip: at the playhead if there is room, otherwise after the last clip, so it never hides one. */
export function nextClipStart(clips: readonly { startTime: number; duration: number }[], playhead: number, duration: number): number {
  const slack = 0.001;
  const blocked = clips.some((clip) => clip.startTime < playhead + duration - slack && clip.startTime + clip.duration > playhead + slack);
  return blocked ? Math.max(...clips.map((clip) => clip.startTime + clip.duration)) : playhead;
}
