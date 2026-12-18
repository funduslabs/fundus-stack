/**
 * @file `Given` steps of the authorization server: registered
 * applications, PKCE verifiers and whole authorizations.
 */
import { Given } from "@cucumber/cucumber";
import { type CryptoKey, importJWK } from "jose";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { authorizeThroughApi } from "../../support/oauth/authorizeThroughApi.ts";
import { blockApplicationThroughApi } from "../../support/oauth/blockApplicationThroughApi.ts";
import { startJwksServer } from "../../support/containers/startJwksServer.ts";
import { createClientKey } from "../../support/oauth/createClientKey.ts";
import { signClientAssertion } from "../../support/oauth/signClientAssertion.ts";
import { createPkceVerifier } from "../../support/oauth/createPkceVerifier.ts";
import { pkceChallengeOf } from "../../support/oauth/pkceChallengeOf.ts";
import { registerApplicationThroughApi } from "../../support/oauth/registerApplicationThroughApi.ts";
import { testServiceKey } from "../../support/service/testServiceKey.ts";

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

Given(
  "the application {string} is registered in {string} with its public key",
  async function (this: PlatformWorld, name: string, tenant: string) {
    const key = await createClientKey();
    this.clientKeys.set(name, key);
    const keys = { jwks: { keys: [key.publicJwk] } };
    await registerApplicationThroughApi(this, { name, tenant, authMethod: "private_key_jwt", keys });
  },
);

Given(
  "the application {string} is registered in {string} with a URL of its public key",
  async function (this: PlatformWorld, name: string, tenant: string) {
    const key = await createClientKey();
    this.clientKeys.set(name, key);
    const jwks = await startJwksServer({
      keys: [key.publicJwk],
      name: `jwks-${this.scenarioId}-${this.jwksServers.length}`,
      network: this.environment.network,
    });
    this.jwksServers.push(jwks);
    const keys = { jwks_uri: jwks.url };
    await registerApplicationThroughApi(this, { name, tenant, authMethod: "private_key_jwt", keys });
  },
);

Given(
  "I remember a client assertion of {string} for tenant {string} as {string}",
  async function (this: PlatformWorld, application: string, tenant: string, name: string) {
    this.values.set(name, await signClientAssertion(this, { application, tenant }));
  },
);

Given(
  "I remember a client assertion of the service {string} for tenant {string} as {string}",
  async function (this: PlatformWorld, service: string, tenant: string, name: string) {
    const { publicJwk, privateJwk } = testServiceKey();
    this.clientKeys.set(service, {
      privateKey: (await importJWK(privateJwk, "ES256")) as CryptoKey,
      publicJwk,
    });
    this.values.set(`${service}.clientId`, service);
    this.values.set(name, await signClientAssertion(this, { application: service, tenant }));
  },
);

Given(
  "I remember a client assertion of {string} for tenant {string} with the {word} {string} as {string}",
  async function (
    this: PlatformWorld,
    application: string,
    tenant: string,
    claim: string,
    value: string,
    name: string,
  ) {
    const override = { name: claim, value };
    this.values.set(name, await signClientAssertion(this, { application, tenant, override }));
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
