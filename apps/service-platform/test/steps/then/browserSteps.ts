/**
 * @file `Then` steps on the page of the host the scenario opened last:
 * headings, text, links, controls, fields, language and theme, and script errors. Steps that look for something
 * wait for it, since products and their pages load lazily.
 */
import { interpolate, waitUntil } from "@fundusstack/testing";
import { deepStrictEqual, ok } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import { fieldsOf, pressablesOf } from "../../support/browser/pageControls.ts";
import type { HostPage } from "../../support/interfaces/HostPage.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The page the scenario opened last. */
function currentPage(world: PlatformWorld): HostPage {
  const page = world.hostPages.at(-1);
  if (page === undefined) throw new Error("The scenario opened no page.");
  return page;
}

/** Waits until `find` finds something on the page; fails with the page's text and errors. */
async function waitForPage<T>(
  world: PlatformWorld,
  description: string,
  find: (page: HostPage) => T | undefined,
) {
  const page = currentPage(world);
  try {
    return await waitUntil(() => find(page), { timeoutMs: 10_000, intervalMs: 50, description });
  } catch (error) {
    const text = page.window.document.body?.textContent ?? "";
    throw new Error(`${String(error)}\nPage text: ${text}\nErrors: ${page.errors.join("\n")}`, {
      cause: error,
    });
  }
}

/** The links of the page as `[text, href]`. */
function linksOf(page: HostPage): [string, string][] {
  return [...page.window.document.querySelectorAll("a[href]")].map((link) => [
    (link.getAttribute("aria-label") ?? link.textContent ?? "").trim(),
    link.getAttribute("href") ?? "",
  ]);
}

Then("the page shows the heading {string}", async function (this: PlatformWorld, heading: string) {
  const expected = interpolate(heading, this.values);
  await waitForPage(this, `the heading "${expected}"`, (page) =>
    [...page.window.document.querySelectorAll("h1")].find((element) => element.textContent === expected),
  );
});

Then("the page shows {string}", async function (this: PlatformWorld, text: string) {
  const expected = interpolate(text, this.values);
  await waitForPage(this, `the text "${expected}"`, (page) =>
    page.window.document.body?.textContent?.includes(expected) ? true : undefined,
  );
});

Then(
  "the page has the link {string} to {string}",
  async function (this: PlatformWorld, text: string, href: string) {
    const expected: [string, string] = [interpolate(text, this.values), interpolate(href, this.values)];
    await waitForPage(this, `the link ${expected.join(" to ")}`, (page) =>
      linksOf(page).find((link) => link[0] === expected[0] && link[1] === expected[1]),
    );
  },
);

Then("the page has no link to {string}", async function (this: PlatformWorld, href: string) {
  const expected = interpolate(href, this.values);
  await sleep(300);
  const links = linksOf(currentPage(this)).filter(
    (link) => link[1] === expected || link[1].startsWith(`${expected}/`),
  );
  deepStrictEqual(links, []);
});

Then(
  "the page is in the language {string} with the theme {string}",
  async function (this: PlatformWorld, language: string, theme: string) {
    await waitForPage(this, `the language "${language}" and the theme "${theme}"`, (page) => {
      const root = page.window.document.documentElement;
      return root.lang === language && root.dataset["theme"] === theme ? true : undefined;
    });
  },
);

Then("the page has no script errors", function (this: PlatformWorld) {
  const { errors } = currentPage(this);
  ok(errors.length === 0, `The page reported errors:\n${errors.join("\n")}`);
});

Then("the page does not show {string}", async function (this: PlatformWorld, text: string) {
  const expected = interpolate(text, this.values);
  await sleep(300);
  ok(
    !currentPage(this).window.document.body?.textContent?.includes(expected),
    `The page shows "${expected}".`,
  );
});

Then("the page has the control {string}", async function (this: PlatformWorld, name: string) {
  const expected = interpolate(name, this.values);
  await waitForPage(this, `the control "${expected}"`, (page) => pressablesOf(page, expected)[0]);
});

Then("the page has no control {string}", async function (this: PlatformWorld, name: string) {
  const expected = interpolate(name, this.values);
  await sleep(300);
  deepStrictEqual(pressablesOf(currentPage(this), expected).length, 0, `The page has "${expected}".`);
});

Then("the field {string} on the page is read-only", async function (this: PlatformWorld, label: string) {
  const expected = interpolate(label, this.values);
  const input = await waitForPage(this, `the field "${expected}"`, (page) => fieldsOf(page, expected)[0]);
  ok(input.disabled || input.readOnly, `The field "${expected}" can be changed.`);
});
