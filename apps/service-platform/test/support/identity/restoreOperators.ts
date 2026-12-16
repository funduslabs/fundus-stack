import { claimOperatorAddress } from "./claimOperatorAddress.ts";
import { harnessOperatorEmail } from "./harnessOperatorEmail.ts";
import { operatorIdOf } from "./operatorIdOf.ts";
import { operatorPoolAddresses } from "./operatorPoolAddresses.ts";
import type { TestEnvironment } from "../interfaces/TestEnvironment.ts";
import { writeTestRelationships } from "../spiceDb/writeTestRelationships.ts";

/**
 * Puts the operators of the test configuration back after a scenario started
 * a service with other operators on the run's SpiceDB: such a service
 * removes the relationships of the operators it does not list and erases
 * their sessions and authenticator apps; when that was in the run's database,
 * the harness operator signs in and enrols again (`resetHarness`), on the
 * next address of the pool: the sign-ins of one address are limited
 * (`rateLimits.signInsPerAddress`), and a run erases the harness operator
 * more often than that.
 */
export async function restoreOperators(
  environment: TestEnvironment,
  input: { readonly resetHarness: boolean },
): Promise<void> {
  await writeTestRelationships(environment.spiceDb, {
    operation: "touch",
    relationships: [harnessOperatorEmail, ...operatorPoolAddresses].map(
      (email) => `installation:installation#member@operator:${operatorIdOf(email)}`,
    ),
  });
  if (!input.resetHarness) return;
  const { harnessOperator } = environment.identity;
  harnessOperator.email = claimOperatorAddress(environment);
  delete harnessOperator.authenticator;
  harnessOperator.sessionExpiresAt = 0;
  harnessOperator.client.cookies.clear();
}
