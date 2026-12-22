import { and, asc, eq, inArray, or, type SQL } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { IFindBoundSecretsArgs } from "../interfaces/IFindBoundSecretsArgs.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { bindingFolderJoin } from "./bindingFolderJoin.ts";
import { bindingSecretJoin } from "./bindingSecretJoin.ts";

/**
 * Reads the stored values of the secrets a service asks for, of those bound
 * to it: one binding per secret and declared name, the oldest, however many
 * objects of the service use it.
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The service account and what it asks for.
 * @returns The bound secrets; what is not bound is left out.
 */
export async function findBoundSecrets(
  transaction: ITenantTransaction,
  input: IFindBoundSecretsArgs,
): Promise<IBoundSecret[]> {
  return transaction.database
    .selectDistinctOn([secretsBinding.secretId, secretsBinding.declaredName], {
      bindingId: secretsBinding.id,
      declaredName: secretsBinding.declaredName,
      secretId: secretsSecret.id,
      folderId: secretsSecret.folderId,
      folderPath: secretsFolder.path,
      name: secretsSecret.name,
      version: secretsSecret.version,
      value: secretsSecret.value,
      dataKey: secretsSecret.dataKey,
    })
    .from(secretsBinding)
    .innerJoin(secretsFolder, bindingFolderJoin())
    .innerJoin(secretsSecret, bindingSecretJoin())
    .where(
      and(
        eq(secretsBinding.tenantId, transaction.tenantId),
        eq(secretsBinding.consumer, input.consumer),
        or(...askedConditions(input)),
      ),
    )
    .orderBy(asc(secretsBinding.secretId), asc(secretsBinding.declaredName), asc(secretsBinding.createdAt));
}

/** One condition per secret asked for by reference, and one for the declared names. */
function askedConditions(input: IFindBoundSecretsArgs): (SQL | undefined)[] {
  return [
    ...input.places.map((place) =>
      and(eq(secretsFolder.path, place.folder), eq(secretsSecret.name, place.name)),
    ),
    ...(input.declaredNames.length === 0
      ? []
      : [inArray(secretsBinding.declaredName, [...input.declaredNames])]),
  ];
}
