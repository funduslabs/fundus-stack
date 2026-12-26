/** The animations of a `FlipText` by the way it turns: the side that comes in and the side that goes out. */
export const FLIP_TEXT_FLIPS = {
  up: { in: "animate-flip-in", out: "animate-flip-out" },
  down: { in: "animate-flip-in-down", out: "animate-flip-out-down" },
} as const;
