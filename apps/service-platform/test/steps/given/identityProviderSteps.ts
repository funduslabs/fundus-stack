/**
 * @file `Given` steps for single sign-on, made through the API by a
 * principal: identity providers (each remembers its id as `{<name>}`),
 * break-glass users and the enforcement of single sign-on. Changes send
 * `If-Match: *`, for the scenarios are about the state, not the ETag.
 */
import { Given } from "@cucumber/cucumber";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Given(
  "{string} added the identity provider {string} to {string}",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const created = (await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, principal).client,
      method: "POST",
      host: requireTenant(this, tenant).host,
      path: "/api/platform/v1/identity-providers",
      body: {
        data: {
          type: "identity-providers",
          attributes: {
            name,
            issuer: `https://${name.toLowerCase()}.idp.example.com`,
            clientId: `fundus-${this.scenarioId}`,
            clientSecret: `secret-of-${name}`,
          },
        },
      },
      expectedStatus: 201,
    })) as { readonly data: { readonly id: string } };
    this.values.set(name, created.data.id);
  },
);

Given(
  "{string} made {string} a break-glass user in {string}",
  async function (this: PlatformWorld, principal: string, user: string, tenant: string) {
    const userId = this.values.get(`${user}.id`) ?? user;
    await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, principal).client,
      method: "PATCH",
      host: requireTenant(this, tenant).host,
      path: `/api/platform/v1/organization/users/${userId}`,
      headers: { "if-match": "*" },
      body: { data: { type: "users", id: userId, attributes: { isBreakGlass: true } } },
      expectedStatus: 200,
    });
  },
);

Given(
  "{string} enforced single sign-on in {string}",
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
          attributes: { settings: { security: { isSsoEnforced: true } } },
        },
      },
      expectedStatus: 200,
    });
  },
);
