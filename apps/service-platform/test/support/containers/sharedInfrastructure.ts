import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";

/** The environment variable in which `scripts/runFeatures.ts` hands the shared infrastructure to the workers. */
const VARIABLE = "FUNDUS_TEST_SHARED";

/**
 * The infrastructure the run shares (`startSharedInfrastructure`), as
 * `scripts/runFeatures.ts` handed it to this worker.
 */
export function sharedInfrastructure(): SharedInfrastructure {
  const value = process.env[VARIABLE];
  if (value === undefined || value === "")
    throw new Error(`${VARIABLE} is not set: run the features with pnpm test:features, which starts it.`);
  return JSON.parse(value) as SharedInfrastructure;
}
