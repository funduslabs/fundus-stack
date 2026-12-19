import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderListQuery } from "../interfaces/IIdentityProviderListQuery.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import { identityProviderSortColumns } from "./identityProviderSortColumns.ts";
import { isIdentityProviderStatus } from "./isIdentityProviderStatus.ts";

/**
 * Reads the identity providers of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the providers' tenant.
 * @param input - The filters, sort order, cursor and page size.
 * @returns The rows of the page, in the sort order.
 */
export async function listIdentityProviderRows(
  transaction: ITenantTransaction,
  input: IIdentityProviderListQuery,
): Promise<IIdentityProvider[]> {
  const { after, orderBy } = sortConditionsOf(input, identityProviderSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(identityIdentityProvider)
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(identityIdentityProvider.status, input.statuses.filter(isIdentityProviderStatus))
          : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
