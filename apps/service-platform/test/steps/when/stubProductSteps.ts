/**
 * @file `When` steps that call the stub product, the way a client uses a
 * token the platform issued.
 */
import { When } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "I call {word} {string} on the stub product with the bearer token {string}",
  async function (this: PlatformWorld, method: string, path: string, token: string) {
    const response = await fetch(new URL(interpolate(path, this.values), this.environment.stubProduct.url), {
      method,
      headers: { authorization: `Bearer ${interpolate(token, this.values)}` },
    });
    if (!response.ok) throw new Error(`The stub product answered ${response.status}.`);
  },
);
