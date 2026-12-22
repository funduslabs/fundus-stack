import { and, eq, inArray, or, type SQL, sql } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import type { ISecretBindingListQuery } from "../interfaces/ISecretBindingListQuery.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { bindingFolderJoin } from "./bindingFolderJoin.ts";
import { bindingSecretJoin } from "./bindingSecretJoin.ts";
import { isBelowPath } from "./isBelowPath.ts";
import { secretBindingColumns } from "./secretBindingColumns.ts";
import { isBoundPlace } from "./isBoundPlace.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the bindings of the transaction's tenant that match the filters, in
 * the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The ids the caller may see (all when `undefined`), the filters, sort order, cursor and page size.
 * @returns At most `limit` bindings.
 */
export async function listSecretBindingRows(
  transaction: ITenantTransaction,
  input: ISecretBindingListQuery,
): Promise<ISecretBinding[]> {
  if (input.visibleIds?.length === 0) return [];
  const columns = {
    createdAt: sql`date_trunc('milliseconds', ${secretsBinding.createdAt})`,
    id: sql`${secretsBinding.id}::text`,
  };
  const { after, orderBy } = sortConditionsOf(input, columns, TIMESTAMP_FIELDS);
  return transaction.database
    .select(secretBindingColumns())
    .from(secretsBinding)
    .innerJoin(secretsFolder, bindingFolderJoin())
    .leftJoin(secretsSecret, bindingSecretJoin())
    .where(and(eq(secretsBinding.tenantId, transaction.tenantId), ...filterConditions(input), after))
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** The conditions of the visible ids and the filters. */
function filterConditions(input: ISecretBindingListQuery): (SQL | undefined)[] {
  const { visibleIds, secretIds, places, consumers, objects, belowPath, sourceId } = input;
  return [
    visibleIds === undefined ? undefined : inArray(secretsBinding.id, [...visibleIds]),
    secretIds === undefined ? undefined : inArray(secretsBinding.secretId, [...secretIds]),
    places === undefined ? undefined : or(...places.map((place) => isBoundPlace(place))),
    consumers === undefined ? undefined : inArray(secretsBinding.consumer, [...consumers]),
    objects === undefined ? undefined : inArray(secretsBinding.object, [...objects]),
    belowPath === undefined ? undefined : isBelowPath(belowPath),
    sourceId === undefined ? undefined : eq(secretsFolder.sourceId, sourceId),
  ];
}
