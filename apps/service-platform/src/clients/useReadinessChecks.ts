import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import { createDatabaseReadinessCheck } from "../services/createDatabaseReadinessCheck.ts";
import { createSpiceDbReadinessCheck } from "../services/createSpiceDbReadinessCheck.ts";
import { createValkeyReadinessCheck } from "../services/createValkeyReadinessCheck.ts";

/** The readiness checks of PostgreSQL, SpiceDB and Valkey that `/health/ready` runs. */
export const useReadinessChecks: IMemoized<readonly IReadinessCheck[]> = memoize(() => [
  createDatabaseReadinessCheck(),
  createSpiceDbReadinessCheck(),
  createValkeyReadinessCheck(),
]);
