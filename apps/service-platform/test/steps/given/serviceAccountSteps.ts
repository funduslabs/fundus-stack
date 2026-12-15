/**
 * @file `Given` steps for service accounts and their credentials, created
 * through the API: an account becomes a principal that sends the access
 * token it got with its client secret.
 */
import { Given } from "@cucumber/cucumber";
import { giveThroughApi } from "../../support/access/giveThroughApi.ts";
import { roleIdThroughApi } from "../../support/access/roleIdThroughApi.ts";
import { createServiceAccountThroughApi } from "../../support/directory/createServiceAccountThroughApi.ts";
import { createClientSecretThroughApi } from "../../support/identity/createClientSecretThroughApi.ts";
import { registerPublicKeyThroughApi } from "../../support/identity/registerPublicKeyThroughApi.ts";
import { requestAccessTokenThroughApi } from "../../support/identity/requestAccessTokenThroughApi.ts";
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
  "{string} signed in the service account {string} in {string} with a new client secret",
  async function (this: PlatformWorld, creator: string, alias: string, tenant: string) {
    await createClientSecretThroughApi(this, { creator, tenant, alias });
    await requestAccessTokenThroughApi(this, { tenant, alias, audience: "platform", as: alias });
  },
);

Given(
  "I remember the HTTP Basic credentials of the service account {string} as {string}",
  function (this: PlatformWorld, alias: string, name: string) {
    const credentials = `${idOf(this, alias)}:${this.values.get(`${alias}.secret`) ?? ""}`;
    this.values.set(name, `Basic ${Buffer.from(credentials).toString("base64")}`);
  },
);

Given(
  "I remember the HTTP Basic credentials of the service account {string} with the secret {string} as {string}",
  function (this: PlatformWorld, alias: string, secret: string, name: string) {
    this.values.set(name, `Basic ${Buffer.from(`${idOf(this, alias)}:${secret}`).toString("base64")}`);
  },
);

Given(
  "{string} registered a public key for the service account {string} in {string}",
  async function (this: PlatformWorld, creator: string, alias: string, tenant: string) {
    await registerPublicKeyThroughApi(this, { creator, tenant, alias });
  },
);

Given(
  "the service account {string} of {string} got an access token for {string} as {string}",
  async function (this: PlatformWorld, alias: string, tenant: string, audience: string, as: string) {
    await requestAccessTokenThroughApi(this, { tenant, alias, audience, as });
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
