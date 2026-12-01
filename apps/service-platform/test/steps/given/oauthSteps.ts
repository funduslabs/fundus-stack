/**
 * @file `Given` steps of the authorization server: registered
 * applications, PKCE verifiers and whole authorizations.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { authorizeThroughApi } from "../../support/oauth/authorizeThroughApi.ts";
import { blockApplicationThroughApi } from "../../support/oauth/blockApplicationThroughApi.ts";
import { createPkceVerifier } from "../../support/oauth/createPkceVerifier.ts";
import { pkceChallengeOf } from "../../support/oauth/pkceChallengeOf.ts";
import { registerApplicationThroughApi } from "../../support/oauth/registerApplicationThroughApi.ts";

Given(
  "the application {string} is registered in {string}",
  async function (this: PlatformWorld, name: string, tenant: string) {
    await registerApplicationThroughApi(this, { name, tenant, authMethod: "none" });
  },
);

Given(
  "the application {string} is registered in {string} with {string}",
  async function (this: PlatformWorld, name: string, tenant: string, authMethod: string) {
    await registerApplicationThroughApi(this, { name, tenant, authMethod });
  },
);

Given("I remember a PKCE verifier as {string}", function (this: PlatformWorld, name: string) {
  const verifier = createPkceVerifier();
  this.values.set(name, verifier);
  this.values.set(`${name}.challenge`, pkceChallengeOf(verifier));
});

Given(
  "{string} signed in to the application {string} with the scope {string} in {string}",
  async function (
    this: PlatformWorld,
    principal: string,
    application: string,
    scope: string,
    tenant: string,
  ) {
    await authorizeThroughApi(this, { principal, application, tenant, scope });
  },
);

Given(
  "{string} authorized the application {string} for {string} in {string}",
  async function (
    this: PlatformWorld,
    principal: string,
    application: string,
    product: string,
    tenant: string,
  ) {
    await authorizeThroughApi(this, { principal, application, tenant, scope: "", product });
  },
);

Given(
  "{string} blocked the application {string} in {string}",
  async function (this: PlatformWorld, principal: string, application: string, tenant: string) {
    await blockApplicationThroughApi(this, { principal, application, tenant, status: "blocked" });
  },
);
