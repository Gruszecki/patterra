export const USAGE_EVENTS = [
  // Tools
  "tool_select",
  // In-tool actions (detail = action id, e.g. flip_h, guideline_solid)
  "action",
  // Editor actions
  "canvas_resize",
  "export",
  "pattern_save",
  // Features
  "quick_tour_open",
  "quick_tour_complete",
  "grading_open",
  "preview_open",
  "template_open",
  "template_create",
  "stitch_fiddle_import",
  "contact_open",
  "auth_signin",
  "auth_signup",
] as const;

export type UsageEvent = (typeof USAGE_EVENTS)[number];
