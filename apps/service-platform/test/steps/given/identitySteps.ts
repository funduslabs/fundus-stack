/**
 * @file `Given` steps for who is signed in: operators from the pool of the
 * test configuration, signed in through the API like the login screen, and
 * the browser cookies a principal carries.
 */
import { deepStrictEqual, notDeepStrictEqual, ok } from "node:assert/strict";
import { Given } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { claimOperatorAddress } from "../../support/identity/claimOperatorAddress.ts";
import { operatorIdOf } from "../../support/identity/operatorIdOf.ts";
import { signInThroughApi } from "../../support/identity/signInThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

Given("{string} is an operator", function (this: PlatformWorld, alias: string) {
  const email = claimOperatorAddress(this.environment);
  this.principals.set(alias, { alias, email, headers: {}, client: createTestClient() });
  this.values.set(`${alias}.email`, email);
  this.values.set(`${alias}.operatorId`, operatorIdOf(email));
});

/** Claims an operator address and signs it in on the operator address, enrolling its authenticator app. */
async function signInNewOperator(world: PlatformWorld, alias: string): Promise<void> {
  const email = claimOperatorAddress(world.environment);
  const client = createTestClient();
  const authenticator = await signInThroughApi({
    environment: world.environment,
    client,
    host: testBaseHost,
    email,
    principalType: "operator",
  });
  world.principals.set(alias, {
    alias,
    email,
    headers: {},
    client,
    ...(authenticator ? { authenticator } : {}),
  });
  world.values.set(`${alias}.email`, email);
  world.values.set(`${alias}.operatorId`, operatorIdOf(email));
}

Given("{string} is signed in as an operator", async function (this: PlatformWorld, alias: string) {
  await signInNewOperator(this, alias);
});

Given(
  "{string} is signed in as an operator who does not hold the permission operator",
  async function (this: PlatformWorld, alias: string) {
    await signInNewOperator(this, alias);
    // The cleanup of the scenario puts the relationship back, so later starts of a replica find SpiceDB complete.
    this.operatorsReconfigured = true;
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "delete",
      relationships: [`installation:installation#member@operator:${this.values.get(`${alias}.operatorId`)}`],
    });
  },
);

Given(
  "{string} signs in as an operator again and enrols a new authenticator app",
  async function (this: PlatformWorld, alias: string) {
    const principal = requirePrincipal(this, alias);
    const former = principal.authenticator;
    ok(former !== undefined, `"${alias}" had no authenticator app.`);
    // The sign-in cannot use the old app: the service erased it, so it asks to enrol a new one.
    const enrolled = await signInThroughApi({
      environment: this.environment,
      client: principal.client,
      host: testBaseHost,
      email: principal.email,
      principalType: "operator",
    });
    ok(enrolled !== undefined, `"${alias}" was not asked to enrol an authenticator app.`);
    notDeepStrictEqual(enrolled.secret, former.secret);
    deepStrictEqual(enrolled.recoveryCodes.length > 0, true);
    principal.authenticator = enrolled;
  },
);

Given(
  "{string} signs in to {string} again",
  async function (this: PlatformWorld, alias: string, tenantAlias: string) {
    const principal = requirePrincipal(this, alias);
    await signInThroughApi({
      environment: this.environment,
      client: principal.client,
      host: requireTenant(this, tenantAlias).host,
      email: principal.email,
      principalType: "user",
      ...(principal.authenticator ? { authenticator: principal.authenticator } : {}),
    });
  },
);

Given(
  "{string} takes the cookies of tenant {string} to tenant {string}",
  function (this: PlatformWorld, alias: string, from: string, to: string) {
    const { client } = requirePrincipal(this, alias);
    const cookies = client.cookies.get(requireTenant(this, from).host) ?? new Map<string, string>();
    client.cookies.set(requireTenant(this, to).host, new Map(cookies));
  },
);

Given("{string} has no cookies", function (this: PlatformWorld, alias: string) {
  requirePrincipal(this, alias).client.cookies.clear();
});

Given(
  "{string} has a copy of the cookies of {string}",
  function (this: PlatformWorld, alias: string, original: string) {
    const source = requirePrincipal(this, original);
    const cookies = new Map([...source.client.cookies].map(([host, jar]) => [host, new Map(jar)]));
    this.principals.set(alias, {
      alias,
      email: source.email,
      headers: {},
      client: { ...createTestClient(), cookies },
    });
  },
);

Given(
  "{string} takes the cookies of the base host to tenant {string}",
  function (this: PlatformWorld, alias: string, to: string) {
    const { client } = requirePrincipal(this, alias);
    client.cookies.set(requireTenant(this, to).host, new Map(client.cookies.get(testBaseHost) ?? []));
  },
);
