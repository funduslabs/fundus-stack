/**
 * @file `Then` steps on a page of the gateway: its text as people read it,
 * its links, and that it is shut off from everything else.
 */
import { requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { doesNotMatch, ok, strictEqual } from "node:assert/strict";
import { createHash } from "node:crypto";
import { Then } from "@cucumber/cucumber";
import type { GatewayWorld } from "../support/interfaces/GatewayWorld.ts";

/** What makes a page run a script or load something, or styles it past its one `<style>`. */
const ACTIVE_CONTENT =
  /<(?:script|link|img|iframe|form)\b|\bsrc\s*=|\son\w+\s*=|\sstyle\s*=|url\(|@import|@font-face/iu;

/** The policy of a page that allows nothing. */
const CLOSED_POLICY = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";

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

/** The `Content-Security-Policy` of the last answer. */
function policyOf(world: GatewayWorld): string | undefined {
  return requireLastExchange(world).response.headers["content-security-policy"];
}

Then("the page has no style, runs and loads nothing", function (this: GatewayWorld) {
  const page = pageOf(this);
  doesNotMatch(page, ACTIVE_CONTENT);
  doesNotMatch(page, /<style\b/iu);
  strictEqual(policyOf(this), CLOSED_POLICY);
});

/** The hash is computed from the page as a browser does, and the whole policy is compared, so nothing else can be allowed. */
Then("the policy of the page allows its one style and nothing else", function (this: GatewayWorld) {
  const page = pageOf(this);
  doesNotMatch(page, ACTIVE_CONTENT);
  const styles = [...page.matchAll(/<style\b[^>]*>(.*?)<\/style>/gisu)].map((match) => match[1] ?? "");
  strictEqual(styles.length, 1, page);
  const hash = createHash("sha256")
    .update(styles[0] ?? "", "utf8")
    .digest("base64");
  strictEqual(policyOf(this), `${CLOSED_POLICY}; style-src 'sha256-${hash}'`);
});
