import { ok } from "node:assert/strict";
import type { IContractDatabase } from "../interfaces/IContractDatabase.ts";
import type { IContractDeletion } from "../interfaces/IContractDeletion.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { requireOption } from "./requireOption.ts";

/**
 * The deletion and the database of the service for a scenario of the
 * deletion feature; the assertion fails when the service did not set them.
 *
 * @param world - The scenario's world.
 * @param options - The service's settings, whose `deletion` and `database` the feature needs.
 * @returns The service's deletion and database for the scenario.
 */
export function deletionFeatureOf(
  world: IExchangeWorld,
  options: IContractSteps,
): { readonly deletion: IContractDeletion; readonly database: IContractDatabase } {
  const deletion = requireOption(options.deletion, "deletion");
  const database = requireOption(options.database, "database");
  ok(
    deletion.isOk && database.isOk,
    "The deletion feature needs the options deletion and database of defineContractSteps.",
  );
  return { deletion: deletion.value(world), database: database.value(world) };
}
