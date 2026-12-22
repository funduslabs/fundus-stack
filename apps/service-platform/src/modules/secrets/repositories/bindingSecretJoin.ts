import { and, eq, type SQL } from "drizzle-orm";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * The condition that joins a binding with its secret.
 *
 * @returns The condition.
 */
export function bindingSecretJoin(): SQL | undefined {
  return and(
    eq(secretsSecret.tenantId, secretsBinding.tenantId),
    eq(secretsSecret.id, secretsBinding.secretId),
  );
}
