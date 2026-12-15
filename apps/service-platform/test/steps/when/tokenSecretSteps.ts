/**
 * @file `When` steps that take a secret the page of the host shows (a new
 * API token) to send requests with it, as whoever copied it would.
 */
import { interpolate } from "@fundusstack/testing";
import { When } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { fieldsOf, lastHostPage, waitOnPage } from "../../support/browser/pageControls.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

When(
  "I use the secret in the field {string} as the token of {string}",
  async function (this: PlatformWorld, label: string, alias: string) {
    const page = lastHostPage(this);
    const expected = interpolate(label, this.values);
    const field = await waitOnPage(page, `the field "${expected}" with a value`, () =>
      fieldsOf(page, expected).find((input) => input.value !== ""),
    );
    this.principals.set(alias, {
      alias,
      email: mailAddressOf(alias, this.scenarioId),
      headers: { authorization: `Bearer ${field.value}` },
      client: createTestClient(),
    });
  },
);
