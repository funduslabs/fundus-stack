/**
 * @file `Given` steps for principals: who the `When` steps send requests as.
 * Sign-in steps that create principals with a session come with the
 * identity module.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { interpolate } from "../../support/http/interpolate.ts";
import { createTestClient } from "../../support/createTestClient.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

Given(
  "{string} uses the bearer token {string}",
  function (this: PlatformWorld, alias: string, token: string) {
    const existing = this.principals.get(alias);
    this.principals.set(alias, {
      alias,
      email: existing?.email ?? mailAddressOf(alias, this.scenarioId),
      headers: { authorization: `Bearer ${interpolate(token, this.values)}` },
      client: existing?.client ?? createTestClient(),
    });
  },
);
