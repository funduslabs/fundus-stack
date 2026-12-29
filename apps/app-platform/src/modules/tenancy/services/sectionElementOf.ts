/**
 * The element of a section of the settings; the first one if several have the slug.
 *
 * @param list The element with the sections (`data-settings-section`).
 * @param slug The slug of the section, if any.
 * @returns The element, or `undefined`.
 */
export function sectionElementOf(list: HTMLElement, slug: string | undefined): HTMLElement | undefined {
  return [...list.querySelectorAll<HTMLElement>("[data-settings-section]")].find(
    (element) => element.dataset["settingsSection"] === slug,
  );
}
