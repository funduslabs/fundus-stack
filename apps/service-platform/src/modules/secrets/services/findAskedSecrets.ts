import type { IDatabaseContext } from "../../../interfaces/IDatabaseContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IAskedSecretsArgs } from "../interfaces/IAskedSecretsArgs.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import { findBoundSecrets } from "../repositories/findBoundSecrets.ts";

/**
 * Finds the secrets a service asks for among those bound to it.
 *
 * @param context - The trace of the work.
 * @param input - The tenant, the service account and its questions.
 * @returns The bound secrets.
 */
export function findAskedSecrets(
  context: IDatabaseContext,
  input: IAskedSecretsArgs,
): Promise<readonly IBoundSecret[]> {
  const { tenantId, consumer, questions } = input;
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      findBoundSecrets(transaction, {
        consumer,
        places: questions.flatMap((question) => ("reference" in question ? [question.place] : [])),
        declaredNames: questions.flatMap((question) =>
          "declaredName" in question ? [question.declaredName] : [],
        ),
      }),
  });
}
