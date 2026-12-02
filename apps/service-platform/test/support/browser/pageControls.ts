import { waitUntil } from "@funduslabs/testing";
import type { HostPage } from "../interfaces/HostPage.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/** Controls a scenario presses: buttons, switches and radio buttons. */
const PRESSABLE = "button, [role=switch], [role=radio]";

/** The page the scenario opened last. */
export function lastHostPage(world: PlatformWorld): HostPage {
  const page = world.hostPages.at(-1);
  if (page === undefined) throw new Error("The scenario opened no page.");
  return page;
}

/**
 * The accessible name of a control as far as the host's pages set it:
 * `aria-label`, else the text of its `<label>` or `aria-labelledby`,
 * else its own text.
 */
function nameOf(element: Element): string {
  const document = element.ownerDocument;
  const label =
    element.getAttribute("aria-label") ??
    (element.id === "" ? null : document.querySelector(`label[for="${element.id}"]`)?.textContent) ??
    element
      .getAttribute("aria-labelledby")
      ?.split(" ")
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ") ??
    element.textContent;
  return (label ?? "")
    .replace(/\s+/gu, " ")
    .replace(/\s*\*$/u, "")
    .trim();
}

/** The enabled pressable controls named `name`, in an open dialog when `inDialog`. */
export function pressablesOf(page: HostPage, name: string, inDialog = false): HTMLElement[] {
  const document = page.window.document;
  const scope = inDialog
    ? [...document.querySelectorAll("[role=dialog], [role=alertdialog]")].at(-1)
    : document;
  if (scope === undefined) return [];
  return [...scope.querySelectorAll<HTMLElement>(PRESSABLE)].filter((element) => nameOf(element) === name);
}

/**
 * The enabled pressable controls whose name starts with `prefix` and a
 * space, such as the per-row "Redeliver <event> of <time>" of a table.
 */
export function pressablesNamedLike(page: HostPage, prefix: string): HTMLElement[] {
  return [...page.window.document.querySelectorAll<HTMLElement>(PRESSABLE)].filter((element) =>
    nameOf(element).startsWith(`${prefix} `),
  );
}

/** Waits until `find` finds something on the page; fails with the page's text and errors. */
export async function waitOnPage<T>(
  page: HostPage,
  description: string,
  find: () => T | undefined,
): Promise<T> {
  try {
    return await waitUntil(find, { timeoutMs: 10_000, intervalMs: 50, description });
  } catch (error) {
    const text = page.window.document.body?.textContent ?? "";
    throw new Error(`${String(error)}\nPage text: ${text}\nErrors: ${page.errors.join("\n")}`, {
      cause: error,
    });
  }
}

/** Presses a control as a pointer would: down, up and click, bubbling, as React and Radix listen. */
export function press(page: HostPage, element: HTMLElement): void {
  const { window } = page;
  const init: MouseEventInit = { bubbles: true, cancelable: true, button: 0 };
  // jsdom may lack PointerEvent; a MouseEvent of the same type reaches the same listeners.
  const Pointer = (window as { PointerEvent?: typeof window.MouseEvent }).PointerEvent ?? window.MouseEvent;
  element.dispatchEvent(new Pointer("pointerdown", { ...init, pointerType: "mouse" } as PointerEventInit));
  element.dispatchEvent(new window.MouseEvent("mousedown", init));
  element.dispatchEvent(new Pointer("pointerup", { ...init, pointerType: "mouse" } as PointerEventInit));
  element.dispatchEvent(new window.MouseEvent("mouseup", init));
  element.dispatchEvent(new window.MouseEvent("click", init));
}

/** Types into an input or text area as a user would: React reads the native value setter and the `input` event. */
export function fillIn(page: HostPage, input: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const { window } = page;
  const prototype =
    input instanceof window.HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  input.focus();
  setter?.call(input, value);
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
}

/** The text inputs and text areas labelled `label`. */
export function fieldsOf(page: HostPage, label: string): (HTMLInputElement | HTMLTextAreaElement)[] {
  return [
    ...page.window.document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"),
  ].filter((input) => nameOf(input) === label);
}
