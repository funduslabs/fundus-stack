/**
 * @file `Given` steps for teams, created through the API by a principal;
 * each remembers the team's id as `{<name>.id}`.
 */
import { Given } from "@cucumber/cucumber";
import { createTeamThroughApi } from "../../support/directory/createTeamThroughApi.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Given(
  "{string} created the team {string} in {string}",
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    await createTeamThroughApi(this, { principal, name, tenant });
  },
);

Given(
  "{string} created the team {string} inside {string} in {string}",
  async function (this: PlatformWorld, principal: string, name: string, parent: string, tenant: string) {
    await createTeamThroughApi(this, { principal, name, parent, tenant });
  },
);

Given(
  "{string} added {string} to the team {string} in {string}",
  async function (this: PlatformWorld, principal: string, user: string, team: string, tenant: string) {
    await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, principal).client,
      method: "POST",
      host: requireTenant(this, tenant).host,
      path: `/api/platform/v1/organization/teams/${this.values.get(`${team}.id`) ?? team}/relationships/members`,
      body: { data: [{ type: "users", id: this.values.get(`${user}.id`) ?? user }] },
      expectedStatus: 204,
    });
  },
);

Given(
  "{string} created {int} teams inside each other in {string}, the outermost is {string}",
  async function (this: PlatformWorld, principal: string, count: number, tenant: string, name: string) {
    await createTeamThroughApi(this, { principal, name, tenant });
    for (let depth = 1; depth < count; depth += 1) {
      const parent = depth === 1 ? name : `${name}-${depth - 1}`;
      await createTeamThroughApi(this, { principal, name: `${name}-${depth}`, parent, tenant });
    }
  },
);
