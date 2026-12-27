/**
 * @file `When` steps that call the stub product, the way a client uses a
 * token the platform issued.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { When } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "I call {word} {string} on the stub product with the bearer token {string}",
  async function (this: PlatformWorld, method: string, path: string, token: string) {
    const url = new URL(interpolate(path, this.values), this.environment.stubProduct.localUrl);
    const response = await this.environment.internalFetch(url.href, {
      method,
      headers: { authorization: `Bearer ${interpolate(token, this.values)}` },
    });
    if (!response.ok) throw new Error(`The stub product answered ${response.status}.`);
  },
);

When("the stub product forgot its requests", async function (this: PlatformWorld) {
  await this.environment.stubProduct.clear();
});
