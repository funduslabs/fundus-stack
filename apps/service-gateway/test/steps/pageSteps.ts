/**
 * @file `Then` steps on a page of the gateway: its text as people read it,
 * its links, and that it is shut off from everything else.
 */
import { requireLastExchange } from "@fundusstack/testing";
import { doesNotMatch, ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { GatewayWorld } from "../support/interfaces/GatewayWorld.ts";

/** What makes a page run a script or load something. */
const ACTIVE_CONTENT = /<(?:script|style|link|img|iframe|form)\b|\bsrc\s*=|\son\w+\s*=|\sstyle\s*=|url\(/iu;

/** The page of the last answer. */
function pageOf(world: GatewayWorld): string {
  return requireLastExchange(world).response.text;
}

Then("the page in {string} reads:", function (this: GatewayWorld, language: string, expected: string) {
  const page = pageOf(this);
  ok(page.includes(`<html lang="${language}">`), page);
  const body = /<body>(.*)<\/body>/su.exec(page)?.[1] ?? "";
  strictEqual(
    body
      .replaceAll(/<[^>]*>/gu, "")
      .replaceAll(/\n+/gu, "\n")
      .trim(),
    expected,
  );
});

Then("the page links {string}", function (this: GatewayWorld, href: string) {
  const page = pageOf(this);
  ok(page.includes(`<a href="${href}" rel="noreferrer">`), page);
});

Then("the page has no link", function (this: GatewayWorld) {
  doesNotMatch(pageOf(this), /<a\b/iu);
});

Then("the page runs and loads nothing", function (this: GatewayWorld) {
  doesNotMatch(pageOf(this), ACTIVE_CONTENT);
  strictEqual(
    requireLastExchange(this).response.headers["content-security-policy"],
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  );
});
