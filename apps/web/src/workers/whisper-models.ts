export type WhisperModelKey = "accurate" | "fast";

interface WhisperModelDefinition {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly downloadSize: string;
  readonly description: string;
}

export const WHISPER_MODELS: Record<WhisperModelKey, WhisperModelDefinition> = {
  accurate: {
    id: "onnx-community/whisper-large-v3-turbo_timestamped",
    label: "Accurate · Large V3 Turbo",
    shortLabel: "Large V3 Turbo",
    downloadSize: "About 760 MB",
    description: "The most accurate captions. Best for videos you post.",
  },
  fast: {
    id: "onnx-community/whisper-tiny",
    label: "Fast · Whisper Tiny",
    shortLabel: "Whisper Tiny",
    downloadSize: "About 100 MB",
    description: "Smaller and faster, but makes more mistakes.",
  },
};

export const DEFAULT_WHISPER_MODEL: WhisperModelKey = "accurate";

export function isWhisperModelKey(value: unknown): value is WhisperModelKey {
  return value === "accurate" || value === "fast";
}
