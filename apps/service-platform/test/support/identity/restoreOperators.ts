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
 * the harness operator signs in and enrols again (`resetHarness`).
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
  delete harnessOperator.authenticator;
  harnessOperator.sessionExpiresAt = 0;
  harnessOperator.client.cookies.clear();
}
