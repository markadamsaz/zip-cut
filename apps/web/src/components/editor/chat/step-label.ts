/** "add_clip applied" is for the AI. People read "Add clip"; the icon already shows how it went. */
export function stepLabel(name: string, summary?: string): string {
  const readable = name.replaceAll("_", " ").replace(/^\w/, (letter) => letter.toUpperCase());
  if (!summary) return readable;
  const raw = /^[a-z0-9]+(?:_[a-z0-9]+)* (applied|ok|failed)$/.exec(summary);
  if (!raw) return summary;
  return raw[1] === "failed" ? `${readable} failed` : readable;
}
