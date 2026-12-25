/**
 * The files offered as a logo, their greatest size in bytes, and the box in
 * pixels an SVG is drawn into, that of the logos the platform stores. The
 * platform checks what it gets by itself.
 */
export const LOGO_FILE = {
  accept: ".png,.jpg,.jpeg,.webp,.svg",
  maxBytes: 1_048_576,
  width: 512,
  height: 128,
} as const;
