/**
 * @file `Given` steps for users, changed through the API by a principal.
 */
import { Given } from "@cucumber/cucumber";
import { createUserThroughApi } from "../../support/directory/createUserThroughApi.ts";
import { deleteUserThroughApi } from "../../support/directory/deleteUserThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Given(
  "{string} deleted the user {string} in {string}",
  async function (this: PlatformWorld, principal: string, user: string, tenant: string) {
    await deleteUserThroughApi(this, { principal, user, tenant });
  },
);

Given(
  "{string} created the users {string} in {string}",
  async function (this: PlatformWorld, principal: string, aliases: string, tenant: string) {
    for (const alias of aliases.split(",").map((name) => name.trim())) {
      await createUserThroughApi(this, { principal, alias, tenant });
    }
  },
);
