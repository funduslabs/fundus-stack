/**
 * @file `Given` steps for roles and permissions: custom roles, and roles
 * or permissions given to users and teams through the API, so that a
 * scenario sets up access the way an admin would.
 */
import { Given } from "@cucumber/cucumber";
import { createRoleThroughApi } from "../../support/access/createRoleThroughApi.ts";
import { giveThroughApi } from "../../support/access/giveThroughApi.ts";
import { roleIdThroughApi } from "../../support/access/roleIdThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The remembered id of a user or team alias, `{<alias>.id}`. */
function idOf(world: PlatformWorld, alias: string): string {
  const id = world.values.get(`${alias}.id`);
  if (id === undefined) throw new Error(`The scenario has no user or team "${alias}".`);
  return id;
}

Given(
  "{string} created the role {string} with the permissions {string} in {string}",
  async function (this: PlatformWorld, principal: string, name: string, permissions: string, tenant: string) {
    await createRoleThroughApi(this, {
      principal,
      tenant,
      name,
      permissions: permissions
        .split(",")
        .map((permission) => permission.trim())
        .filter(Boolean),
    });
  },
);

Given(
  "{string} gave the role {string} to {string} in {string}",
  async function (this: PlatformWorld, principal: string, role: string, user: string, tenant: string) {
    await giveThroughApi(this, {
      principal,
      tenant,
      kind: "roles",
      id: await roleIdThroughApi(this, { principal, tenant, role }),
      holderType: "users",
      holderId: idOf(this, user),
    });
  },
);

Given(
  "{string} gave the role {string} to the team {string} in {string}",
  async function (this: PlatformWorld, principal: string, role: string, team: string, tenant: string) {
    await giveThroughApi(this, {
      principal,
      tenant,
      kind: "roles",
      id: await roleIdThroughApi(this, { principal, tenant, role }),
      holderType: "teams",
      holderId: idOf(this, team),
    });
  },
);

Given(
  "{string} gave the role {string} to the team {string} with its subteams in {string}",
  async function (this: PlatformWorld, principal: string, role: string, team: string, tenant: string) {
    await giveThroughApi(this, {
      principal,
      tenant,
      kind: "roles",
      id: await roleIdThroughApi(this, { principal, tenant, role }),
      holderType: "teams",
      holderId: idOf(this, team),
      shouldIncludeSubteams: true,
    });
  },
);

Given(
  "{string} gave the permission {string} to {string} in {string}",
  async function (this: PlatformWorld, principal: string, permission: string, user: string, tenant: string) {
    await giveThroughApi(this, {
      principal,
      tenant,
      kind: "permissions",
      id: permission,
      holderType: "users",
      holderId: idOf(this, user),
    });
  },
);

Given(
  "{string} gave the permission {string} to the team {string} in {string}",
  async function (this: PlatformWorld, principal: string, permission: string, team: string, tenant: string) {
    await giveThroughApi(this, {
      principal,
      tenant,
      kind: "permissions",
      id: permission,
      holderType: "teams",
      holderId: idOf(this, team),
    });
  },
);

Given(
  "I remember the {word} role of {string} as {string}",
  async function (this: PlatformWorld, role: string, tenant: string, name: string) {
    const owner = this.tenants.get(tenant)?.ownerAlias;
    if (owner === undefined) throw new Error(`The organization "${tenant}" has no signed-in owner.`);
    this.values.set(name, await roleIdThroughApi(this, { principal: owner, tenant, role }));
  },
);
