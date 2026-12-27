/**
 * The element that scrolls the pages of the console (`AppShellBody`).
 *
 * @param element An element of a page.
 * @returns The scrolling area around it.
 */
export function scrollingBodyOf(element: HTMLElement): Element | null {
  return element.closest('[data-slot="app-shell-body"]');
}
