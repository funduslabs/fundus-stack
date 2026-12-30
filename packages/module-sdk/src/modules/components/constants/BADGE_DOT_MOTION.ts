/**
 * How the dot of a status moves with `isAnimated`: live or sent (`success`, `info`)
 * pings, waiting (`warning`) turns in ticks, failed (`danger`) shakes now and then.
 * The failed dot is a diamond either way; reduced motion stops the motion.
 */
export const BADGE_DOT_MOTION = {
  neutral: "none",
  data: "none",
  accent: "none",
  external: "none",
  success: "ping",
  info: "ping",
  warning: "tick",
  danger: "shake",
} as const;
