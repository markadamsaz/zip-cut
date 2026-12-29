type EventProperties = Record<string, string | number | boolean | null>;

/** Zip Cut tracks nothing. The calls stay so the screens that made them do not change; they do nothing. */
const track = (_event: string, _properties?: EventProperties): void => {};
const identify = (_userId: string, _properties?: EventProperties): void => {};

export function useAnalytics() {
  return { track, identify, isEnabled: false };
}

export const AnalyticsEvents = {
  PROJECT_CREATED: "project_created",
  PROJECT_OPENED: "project_opened",
  PROJECT_EXPORTED: "project_exported",
  CLIP_ADDED: "clip_added",
  TEXT_ADDED: "text_added",
  EFFECT_APPLIED: "effect_applied",
  PARTICLE_EFFECT_ADDED: "particle_effect_added",
  TEMPLATE_USED: "template_used",
} as const;
