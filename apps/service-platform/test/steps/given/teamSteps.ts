/**
 * @file `Given` steps for teams, created through the API by a principal;
 * each remembers the team's id as `{<name>.id}`.
 */
import { Given } from "@cucumber/cucumber";
import { createTeamThroughApi } from "../../support/directory/createTeamThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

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
