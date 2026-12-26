/**
 * @file `Then` steps on the host page's Content Security Policy and the
 * nonce the page carries for it.
 */
import { requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { match, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The nonce of `style-src` in a Content Security Policy. */
const STYLE_NONCE = /(?:^|;)\s*style-src [^;]*'nonce-([\w+/=-]+)'/u;

Then(
  "the response header {string} matches {string}",
  function (this: PlatformWorld, name: string, pattern: string) {
    const value = requireLastExchange(this).response.headers[name.toLowerCase()];
    ok(value, `The response has no ${name} header.`);
    match(value, new RegExp(pattern, "u"));
  },
);

Then("the page carries the style nonce of its Content Security Policy", function (this: PlatformWorld) {
  const { response } = requireLastExchange(this);
  const nonce = STYLE_NONCE.exec(response.headers["content-security-policy"] ?? "")?.[1];
  ok(nonce, "The Content Security Policy has no style nonce.");
  ok(
    response.text.includes(`<meta property="csp-nonce" nonce="${nonce}"`),
    "The page does not carry the nonce of its policy.",
  );
});

Then("the real browser reported no Content Security Policy violation", function (this: PlatformWorld) {
  const violations = this.browserErrors.filter((error) => error.includes("Content Security Policy"));
  ok(violations.length === 0, `Violations:\n${violations.join("\n")}`);
});
