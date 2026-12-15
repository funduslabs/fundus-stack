export const STATUS_INDICATOR_LEDS = {
  neutral: "[--led:var(--fui-fg-subtle)] [--led-glow:transparent]",
  data: "[--led:var(--fui-data)]",
  accent: "[--led:var(--fui-accent)]",
  success: "[--led:var(--fui-success)]",
  warning: "[--led:var(--fui-warning)]",
  danger: "[--led:var(--fui-danger)]",
  info: "[--led:var(--fui-info)]",
} as const;
