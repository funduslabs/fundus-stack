/**
 * @file `Given` steps for service accounts and tokens, created through the
 * API: an account becomes a principal that sends its API token, and so
 * does a personal access token of a user.
 */
import { Given } from "@cucumber/cucumber";
import { giveThroughApi } from "../../support/access/giveThroughApi.ts";
import { roleIdThroughApi } from "../../support/access/roleIdThroughApi.ts";
import { createServiceAccountThroughApi } from "../../support/directory/createServiceAccountThroughApi.ts";
import { createTokenThroughApi } from "../../support/identity/createTokenThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The remembered id of an alias, `{<alias>.id}`. */
function idOf(world: PlatformWorld, alias: string): string {
  const id = world.values.get(`${alias}.id`);
  if (id === undefined) throw new Error(`The scenario has no user or service account "${alias}".`);
  return id;
}

Given(
  "the organization {string} has the service account {string}",
  async function (this: PlatformWorld, tenant: string, alias: string) {
    await createServiceAccountThroughApi(this, { tenant, alias, permissions: [] });
  },
);

Given(
  "the organization {string} has the service account {string} with the permissions {string}",
  async function (this: PlatformWorld, tenant: string, alias: string, permissions: string) {
    await createServiceAccountThroughApi(this, {
      tenant,
      alias,
      permissions: permissions
        .split(",")
        .map((permission) => permission.trim())
        .filter(Boolean),
    });
  },
);

Given(
  "{string} created the personal access token {string} in {string}",
  async function (this: PlatformWorld, user: string, alias: string, tenant: string) {
    await createTokenThroughApi(this, {
      creator: user,
      tenant,
      holderPath: `users/${idOf(this, user)}`,
      alias,
    });
  },
);

Given(
  "{string} created the API token {string} of the service account {string} in {string}",
  async function (
    this: PlatformWorld,
    creator: string,
    alias: string,
    serviceAccount: string,
    tenant: string,
  ) {
    await createTokenThroughApi(this, {
      creator,
      tenant,
      holderPath: `service-accounts/${idOf(this, serviceAccount)}`,
      alias,
    });
  },
);

Given(
  "{string} gave the role {string} to the service account {string} in {string}",
  async function (
    this: PlatformWorld,
    principal: string,
    role: string,
    serviceAccount: string,
    tenant: string,
  ) {
    await giveThroughApi(this, {
      principal,
      tenant,
      kind: "roles",
      id: await roleIdThroughApi(this, { principal, tenant, role }),
      holderType: "service-accounts",
      holderId: idOf(this, serviceAccount),
    });
  },
);

Given(
  "I remember the time in {int} second(s) as {string}",
  function (this: PlatformWorld, seconds: number, name: string) {
    this.values.set(name, new Date(Date.now() + seconds * 1000).toISOString());
  },
);
