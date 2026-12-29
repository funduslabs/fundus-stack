/**
 * Whether what the pointer entered when it left an element is still inside of it.
 *
 * @param element The element.
 * @param entered What the pointer entered (`relatedTarget`); `null` outside of the page.
 * @returns Whether the pointer is still on the element.
 */
export function isWithinElement(element: Element, entered: EventTarget | null): boolean {
  return entered instanceof Node && element.contains(entered);
}
