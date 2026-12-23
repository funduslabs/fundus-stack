/**
 * @file `Then` steps that read the HTML of the mail read last, from Mailpit
 * or the stand-in mail service: its language, what it shows and that it
 * loads nothing from outside. The plain text is read by `mailSteps.ts`.
 */
import { interpolate } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** What makes a mail program load something from outside: an image, a style sheet, a font or a frame. */
const REMOTE_CONTENT = [
  /<img\b/iu,
  /<link\b/iu,
  /<script\b/iu,
  /<iframe\b/iu,
  /\bsrc\s*=/iu,
  /url\(/iu,
  /@import/iu,
];

/** The HTML of the mail read last. */
function htmlOf(world: PlatformWorld): string {
  ok(world.lastMail, "No mail was read yet.");
  ok(world.lastMail.html !== "", `The mail has no HTML:\n${world.lastMail.text}`);
  return world.lastMail.html;
}

Then("the mail is written in {string}", function (this: PlatformWorld, language: string) {
  const html = htmlOf(this);
  ok(html.includes(`<html lang="${language}"`), `The HTML of the mail is not in "${language}":\n${html}`);
});

Then("the HTML of the mail contains {string}", function (this: PlatformWorld, template: string) {
  const html = htmlOf(this);
  const text = interpolate(template, this.values);
  ok(html.includes(text), `The HTML of the mail does not contain "${text}":\n${html}`);
});

Then("the HTML of the mail does not contain {string}", function (this: PlatformWorld, template: string) {
  const html = htmlOf(this);
  const text = interpolate(template, this.values);
  ok(!html.includes(text), `The HTML of the mail contains "${text}":\n${html}`);
});

Then("the HTML of the mail shows the code of its plain text on its own", function (this: PlatformWorld) {
  const html = htmlOf(this);
  const code = /^(\d{6})$/mu.exec(this.lastMail?.text ?? "")?.[1];
  ok(code, `The plain text has no code on a line of its own:\n${this.lastMail?.text ?? ""}`);
  ok(
    html.includes(`>${code}</td>`),
    `The HTML does not show the code ${code} in a cell of its own:\n${html}`,
  );
});

Then("the mail loads nothing from outside", function (this: PlatformWorld) {
  const html = htmlOf(this);
  const found = REMOTE_CONTENT.filter((pattern) => pattern.test(html));
  ok(found.length === 0, `The HTML of the mail loads from outside (${found.join(", ")}):\n${html}`);
});
