/**
 * Whether the user asked their system for less motion.
 *
 * @returns Whether to leave out animations.
 */
export function prefersReducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
