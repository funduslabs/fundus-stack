import type { BADGE_DOT_COLORS } from "../constants/BADGE_DOT_COLORS.ts";

/** Props of the dot of a `Badge`. */
export interface IBadgeDotProps {
  /** The tone of the badge, which colours the dot. */
  readonly tone: keyof typeof BADGE_DOT_COLORS;
  /** Moves the dot by its tone. */
  readonly isAnimated: boolean;
}
