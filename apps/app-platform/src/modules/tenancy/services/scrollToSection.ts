import type { IScrollToSectionArgs } from "../interfaces/IScrollToSectionArgs.ts";
import { prefersReducedMotion } from "./prefersReducedMotion.ts";
import { sectionElementOf } from "./sectionElementOf.ts";

/**
 * Scrolls to a section of the settings, or to the top of the page without one.
 *
 * @param args See {@link IScrollToSectionArgs}.
 */
export function scrollToSection({ list, body, slug, isSmooth }: IScrollToSectionArgs): void {
  const behavior = isSmooth && !prefersReducedMotion() ? "smooth" : "instant";
  const section = sectionElementOf(list, slug);
  if (section === undefined) body.scrollTo({ top: 0, behavior });
  else section.scrollIntoView({ block: "start", behavior });
}
