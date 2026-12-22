import { and, asc, eq, inArray, or, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { IFindBoundSecretsArgs } from "../interfaces/IFindBoundSecretsArgs.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { secretsSource } from "../tables/secretsSource.ts";
import { bindingFolderJoin } from "./bindingFolderJoin.ts";
import { bindingSecretJoin } from "./bindingSecretJoin.ts";
import { boundNameColumn } from "./boundNameColumn.ts";
import { boundPathColumn } from "./boundPathColumn.ts";
import { folderSourceJoin } from "./folderSourceJoin.ts";

/**
 * Reads the secrets a service asks for, with their stored values or sources, of those bound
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
  const placed = placeColumns();
  return transaction.database
    .selectDistinctOn(placed, {
      bindingId: secretsBinding.id,
      declaredName: secretsBinding.declaredName,
      folderId: secretsBinding.folderId,
      path: boundPathColumn(),
      name: boundNameColumn(),
      stored: {
        secretId: secretsSecret.id,
        version: secretsSecret.version,
        value: secretsSecret.value,
        dataKey: secretsSecret.dataKey,
      },
      source: secretsSource,
      sourcePath: secretsFolder.sourcePath,
      entryPath: secretsBinding.entryPath,
    })
    .from(secretsBinding)
    .innerJoin(secretsFolder, bindingFolderJoin())
    .leftJoin(secretsSecret, bindingSecretJoin())
    .leftJoin(secretsSource, folderSourceJoin())
    .where(
      and(
        eq(secretsBinding.tenantId, transaction.tenantId),
        eq(secretsBinding.consumer, input.consumer),
        or(...askedConditions(input)),
      ),
    )
    .orderBy(...placed.map((column) => asc(column)), asc(secretsBinding.createdAt));
}

/** One condition per secret asked for by reference, and one for the declared names. */
function askedConditions(input: IFindBoundSecretsArgs): (SQL | undefined)[] {
  return [
    ...input.places.map((place) =>
      and(eq(boundPathColumn(), place.folder), eq(boundNameColumn(), place.name)),
    ),
    ...(input.declaredNames.length === 0
      ? []
      : [inArray(secretsBinding.declaredName, [...input.declaredNames])]),
  ];
}

/** The columns that tell two bound secrets apart, whatever objects of the service use them. */
function placeColumns(): PgColumn[] {
  return [
    secretsBinding.folderId,
    secretsBinding.secretId,
    secretsBinding.entryPath,
    secretsBinding.entryName,
    secretsBinding.declaredName,
  ];
}
