/**
 * @file Steps for the certificate of a tenant's authority as the API shows
 * it: the stored certificate, and never a private key.
 */
import { Then } from "@cucumber/cucumber";
import { readJsonPointer, requireLastExchange } from "@fundusstack/testing";
import { equal, ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { tenantAuthorityOf } from "../../support/trust/tenantAuthorityOf.ts";

Then(
  "the response value {string} is the certificate of the authority of {string}",
  async function (this: PlatformWorld, pointer: string, tenant: string) {
    const { response } = requireLastExchange(this);
    equal(
      readJsonPointer(response.json, pointer),
      await tenantAuthorityOf(this, requireTenant(this, tenant).id),
    );
  },
);

Then("the response contains no private key", function (this: PlatformWorld) {
  const { response } = requireLastExchange(this);
  ok(!/PRIVATE KEY/u.test(`${JSON.stringify(response.headers)}${response.text}`), "The answer holds a key.");
});
