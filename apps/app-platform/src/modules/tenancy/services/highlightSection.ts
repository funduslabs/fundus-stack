import { SECTION_HIGHLIGHT } from "../constants/SECTION_HIGHLIGHT.ts";
import { prefersReducedMotion } from "./prefersReducedMotion.ts";

/**
 * Points out a section of the settings for a moment; only by colour for
 * users who prefer less motion.
 *
 * @param section The section.
 */
export function highlightSection(section: HTMLElement): void {
  const { growth, background } = SECTION_HIGHLIGHT;
  section.animate([...background.keyframes], background.options);
  if (!prefersReducedMotion()) section.animate([...growth.keyframes], growth.options);
}
