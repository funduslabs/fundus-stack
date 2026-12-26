/**
 * @file `Given` steps for tenants (organizations). Tenants are created by
 * the harness operator through `POST /tenants`, with a unique slug per
 * scenario; an organization with an owner also has its owner invitation
 * accepted, so the owner is signed in (`{<owner>.id}`, `{<owner>.email}`).
 * More users join through invitations; extra owners and admins are given
 * the built-in role by the owner.
 */
import { Given } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { createTestClient } from "../../support/createTestClient.ts";
import { joinOrganization } from "../../support/directory/joinOrganization.ts";
import { acceptInvitationThroughApi } from "../../support/identity/acceptInvitationThroughApi.ts";
import { createTenantThroughApi } from "../../support/identity/createTenantThroughApi.ts";
import { readUserIdThroughApi } from "../../support/identity/readUserIdThroughApi.ts";
import type { OrganizationOwnerInput } from "../../support/interfaces/OrganizationOwnerInput.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { ScenarioTenantInput } from "../../support/interfaces/ScenarioTenantInput.ts";
import type { TenantFixture } from "../../support/interfaces/TenantFixture.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

/** Creates a tenant of the scenario and remembers its id as `{<alias>.id}`. */
async function createTenant(world: PlatformWorld, input: ScenarioTenantInput): Promise<TenantFixture> {
  const { environment, servicePort } = world;
  const service =
    input.isThroughOwnService === true && servicePort !== undefined
      ? { ...environment.service, port: servicePort }
      : environment.service;
  const tenant = await createTenantThroughApi(
    { ...environment, service },
    {
      alias: input.alias,
      slug: `${input.alias.toLowerCase()}-${world.scenarioId}`,
      ...(input.host === undefined ? {} : { host: input.host }),
      ownerEmail: input.ownerEmail,
      isMfaRequired: input.isMfaRequired,
      ...(input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt }),
    },
  );
  world.tenants.set(input.alias, tenant);
  world.values.set(`${input.alias}.id`, tenant.id);
  world.values.set(`${input.alias}.slug`, tenant.slug);
  world.values.set(`${input.alias}.host`, tenant.host);
  return tenant;
}

/** Creates an organization whose owner accepted the invitation and is signed in. */
async function createOrganizationWithOwner(
  world: PlatformWorld,
  input: OrganizationOwnerInput,
): Promise<void> {
  const email = mailAddressOf(input.owner, world.scenarioId);
  const tenant = await createTenant(world, {
    alias: input.alias,
    ownerEmail: email,
    isMfaRequired: input.isMfaRequired,
    ...(input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt }),
    ...(input.isThroughOwnService === undefined ? {} : { isThroughOwnService: input.isThroughOwnService }),
  });
  world.tenants.set(input.alias, { ...tenant, ownerAlias: input.owner });
  const client = createTestClient();
  const authenticator = await acceptInvitationThroughApi({
    environment: world.environment,
    client,
    tenant,
    email,
    displayName: input.owner,
  });
  world.principals.set(input.owner, {
    alias: input.owner,
    email,
    headers: {},
    client,
    ...(authenticator ? { authenticator } : {}),
  });
  world.values.set(`${input.owner}.email`, email);
  world.values.set(
    `${input.owner}.id`,
    await readUserIdThroughApi({ environment: world.environment, client, tenant }),
  );
}

Given("a tenant {string}", async function (this: PlatformWorld, alias: string) {
  await createTenant(this, {
    alias,
    ownerEmail: mailAddressOf(`${alias}-owner`, this.scenarioId),
    isMfaRequired: false,
  });
});

Given(
  "a demo {string} that ends at {string}",
  async function (this: PlatformWorld, alias: string, expiresAt: string) {
    await createTenant(this, {
      alias,
      ownerEmail: mailAddressOf(`${alias}-owner`, this.scenarioId),
      isMfaRequired: false,
      expiresAt,
    });
  },
);

Given(
  "a demo {string} that ends in {int} days with the owner {string}",
  async function (this: PlatformWorld, alias: string, days: number, owner: string) {
    const expiresAt = new Date(Date.now() + days * 86_400_000).toISOString();
    await createOrganizationWithOwner(this, { alias, owner, isMfaRequired: false, expiresAt });
  },
);

Given(
  "a demo {string} that ends at {string} with the owner {string}",
  async function (this: PlatformWorld, alias: string, expiresAt: string, owner: string) {
    await createOrganizationWithOwner(this, { alias, owner, isMfaRequired: false, expiresAt });
  },
);

Given(
  "the service of the scenario created the demo {string} with the owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    await createOrganizationWithOwner(this, {
      alias,
      owner,
      isMfaRequired: false,
      expiresAt: "2099-01-01T00:00:00.000Z",
      isThroughOwnService: true,
    });
  },
);

Given(
  "the service of the scenario created the organization {string} with the owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    await createOrganizationWithOwner(this, {
      alias,
      owner,
      isMfaRequired: false,
      isThroughOwnService: true,
    });
  },
);

Given(
  "a tenant {string} at the address {string}",
  async function (this: PlatformWorld, alias: string, host: string) {
    await createTenant(this, {
      alias,
      host: interpolate(host, this.values),
      ownerEmail: mailAddressOf(`${alias}-owner`, this.scenarioId),
      isMfaRequired: false,
    });
  },
);

Given(
  "a tenant {string} with the invited owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    this.values.set(`${owner}.email`, mailAddressOf(owner, this.scenarioId));
    await createTenant(this, {
      alias,
      ownerEmail: mailAddressOf(owner, this.scenarioId),
      isMfaRequired: false,
    });
  },
);

Given(
  "a tenant {string} that requires MFA with the invited owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    this.values.set(`${owner}.email`, mailAddressOf(owner, this.scenarioId));
    await createTenant(this, {
      alias,
      ownerEmail: mailAddressOf(owner, this.scenarioId),
      isMfaRequired: true,
    });
  },
);

Given(
  "an organization {string} with the owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    await createOrganizationWithOwner(this, { alias, owner, isMfaRequired: false });
  },
);

Given(
  "an organization {string} that requires MFA with the owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    await createOrganizationWithOwner(this, { alias, owner, isMfaRequired: true });
  },
);

Given(
  "the organization {string} has the member {string}",
  async function (this: PlatformWorld, alias: string, user: string) {
    await joinOrganization(this, { tenant: alias, user, roles: [] });
  },
);

Given(
  "the organization {string} has the owner {string}",
  async function (this: PlatformWorld, alias: string, user: string) {
    await joinOrganization(this, { tenant: alias, user, roles: ["owner"] });
  },
);

Given(
  "the organization {string} has the admin {string}",
  async function (this: PlatformWorld, alias: string, user: string) {
    await joinOrganization(this, { tenant: alias, user, roles: ["admin"] });
  },
);
