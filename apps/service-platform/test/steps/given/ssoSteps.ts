/**
 * @file `Given` steps of single sign-on with the scenario's own identity
 * providers (`startIdentityProviderServer`): a provider added through the
 * API remembers its id as `{<name>}` and its client secret for the codes
 * the test makes; the tenant's just-in-time provisioning.
 */
import { Given } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { randomBytes } from "node:crypto";
import { startIdentityProviderServer } from "../../support/containers/startIdentityProviderServer.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { IdentityProviderServer } from "../../support/interfaces/IdentityProviderServer.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The identity providers of the scenario, started at the first use. */
async function identityProvidersOf(world: PlatformWorld): Promise<IdentityProviderServer> {
  world.identityProviderServer ??= await startIdentityProviderServer({
    name: `oidc-${world.scenarioId}`,
    network: world.environment.network,
  });
  return world.identityProviderServer;
}

/** Adds a provider of the scenario's server to a tenant through the API. */
async function addTestProvider(
  world: PlatformWorld,
  input: {
    readonly principal: string;
    readonly name: string;
    readonly tenant: string;
    readonly emailDomains: readonly string[];
    readonly path?: string;
  },
): Promise<void> {
  const server = await identityProvidersOf(world);
  const path = input.path ?? input.name.toLowerCase();
  const clientId = `client-${path}-${world.scenarioId}`;
  const clientSecret = `secret-${randomBytes(12).toString("base64url")}`;
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/identity-providers",
    body: {
      data: {
        type: "identity-providers",
        attributes: {
          name: input.name,
          issuer: `${server.url}/${path}`,
          clientId,
          clientSecret,
          emailDomains: input.emailDomains,
        },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.values.set(input.name, created.data.id);
  world.values.set(`${input.name}.clientId`, clientId);
  world.values.set(`${input.name}.issuer`, `${server.url}/${path}`);
  world.values.set(`client:${clientId}`, clientSecret);
}

Given(
  "{string} added the test identity provider {string} to {string}",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    await addTestProvider(this, { principal, name, tenant, emailDomains: [] });
  },
);

Given(
  "{string} added the test identity provider {string} to {string} for the email domain {string}",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string, domain: string) {
    const emailDomains = [interpolate(domain, this.values)];
    await addTestProvider(this, { principal, name, tenant, emailDomains });
  },
);

Given(
  "{string} added the test identity provider {string} to {string} whose discovery names another issuer",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const path = `mismatch-${name.toLowerCase()}`;
    await addTestProvider(this, { principal, name, tenant, emailDomains: [], path });
  },
);

Given(
  "{string} added the test identity provider {string} to {string} whose discovery document cannot be fetched",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const path = `down-${name.toLowerCase()}`;
    await addTestProvider(this, { principal, name, tenant, emailDomains: [], path });
  },
);

Given(
  "{string} added the test identity provider {string} to {string} whose discovery names a token endpoint with a user name",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const path = `unusable-${name.toLowerCase()}`;
    await addTestProvider(this, { principal, name, tenant, emailDomains: [], path });
  },
);

Given(
  "{string} added the test identity provider {string} to {string} whose key set has no signing key",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const path = `keyless-${name.toLowerCase()}`;
    await addTestProvider(this, { principal, name, tenant, emailDomains: [], path });
  },
);

Given(
  "{string} disabled the identity provider {string} in {string}",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const id = this.values.get(name) ?? name;
    await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, principal).client,
      method: "PATCH",
      host: requireTenant(this, tenant).host,
      path: `/api/platform/v1/identity-providers/${id}`,
      headers: { "if-match": "*" },
      body: { data: { type: "identity-providers", id, attributes: { status: "disabled" } } },
      expectedStatus: 200,
    });
  },
);

Given(
  "{string} turned on just-in-time provisioning in {string}",
  async function (this: PlatformWorld, principal: string, tenant: string) {
    const organization = requireTenant(this, tenant);
    await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, principal).client,
      method: "PATCH",
      host: organization.host,
      path: "/api/platform/v1/organization",
      headers: { "if-match": "*" },
      body: {
        data: {
          type: "organizations",
          id: organization.id,
          attributes: { settings: { security: { isJustInTimeProvisioningEnabled: true } } },
        },
      },
      expectedStatus: 200,
    });
  },
);
