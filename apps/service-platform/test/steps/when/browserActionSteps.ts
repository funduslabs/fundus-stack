/**
 * @file `When` steps that check boxes on the page of the host the scenario
 * opened last, in the open dialog if there is one: by their label, or a
 * permission by its id. A box already checked stays checked.
 */
import { interpolate, waitUntil } from "@fundusstack/testing";
import { When } from "@cucumber/cucumber";
import { lastHostPage, press, pressablesOf, waitOnPage } from "../../support/browser/pageControls.ts";
import type { HostPage } from "../../support/interfaces/HostPage.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** Whether the page has an open dialog. */
function hasDialog(page: HostPage): boolean {
  return page.window.document.querySelector("[role=dialog], [role=alertdialog]") !== null;
}

/** Checks a checkbox that is not checked yet, and waits until it is. */
async function check(page: HostPage, checkbox: HTMLElement, description: string): Promise<void> {
  if (checkbox.getAttribute("aria-checked") !== "true") press(page, checkbox);
  await waitUntil(() => (checkbox.getAttribute("aria-checked") === "true" ? true : undefined), {
    timeoutMs: 5_000,
    intervalMs: 50,
    description: `${description} to be checked`,
  });
}

When("I check {string} on the page", async function (this: PlatformWorld, label: string) {
  const page = lastHostPage(this);
  const expected = interpolate(label, this.values);
  const checkbox = await waitOnPage(page, `the checkbox "${expected}"`, () =>
    pressablesOf(page, expected, hasDialog(page)).find(
      (element) => element.getAttribute("role") === "checkbox" && !element.hasAttribute("disabled"),
    ),
  );
  await check(page, checkbox, `the checkbox "${expected}"`);
});

When("I check the permission {string} on the page", async function (this: PlatformWorld, id: string) {
  const page = lastHostPage(this);
  const checkbox = await waitOnPage(
    page,
    `the permission "${id}"`,
    () =>
      page.window.document.querySelector<HTMLElement>(`[data-permission="${id}"]:not([disabled])`) ??
      undefined,
  );
  await check(page, checkbox, `the permission "${id}"`);
});
