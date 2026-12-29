/** How far below the top of the scrolling area a section still counts as the one in view, in pixels. */
const VIEW_LINE_PX = 80;

/**
 * The section the user looks at: the last one that starts
 * at or above a line near the top of the scrolling area; at the end of the
 * page the last one, which may be too short to reach that line.
 *
 * @param list The element with the sections (`data-settings-section`).
 * @param body The scrolling area.
 * @returns The slug, or `undefined` above the first section.
 */
export function sectionInViewOf(list: HTMLElement, body: Element): string | undefined {
  const sections = [...list.querySelectorAll<HTMLElement>("[data-settings-section]")];
  const line = body.getBoundingClientRect().top + VIEW_LINE_PX;
  // Scroll positions are fractional: within a pixel of the end is the end.
  const isAtEnd = body.scrollTop > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
  const inView = isAtEnd
    ? sections.at(-1)
    : sections.findLast((section) => section.getBoundingClientRect().top <= line);
  return inView?.dataset["settingsSection"];
}
