import { and, eq, gt, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IInvitationListQuery } from "../interfaces/IInvitationListQuery.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";
import { invitationSortColumns } from "./invitationSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt", "expiresAt"] as const;

/**
 * Reads the invitations of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The filters, sort order, cursor and page size.
 * @returns At most `limit` invitations.
 */
export async function listInvitationRows(
  transaction: ITenantTransaction,
  input: IInvitationListQuery,
): Promise<IInvitation[]> {
  const { after, orderBy } = sortConditionsOf(input, invitationSortColumns(), TIMESTAMP_FIELDS);
  return transaction.database
    .select()
    .from(directoryInvitation)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        input.emails.length > 0 ? inArray(directoryInvitation.email, [...input.emails]) : undefined,
        statusCondition(input.statuses),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** `filter[status]` on the status as shown: a pending invitation past its expiry is `expired`. */
function statusCondition(statuses: readonly string[]): SQL | undefined {
  if (statuses.length === 0) return undefined;
  const now = new Date();
  const pending = eq(directoryInvitation.status, "pending");
  const conditions: Record<string, SQL | undefined> = {
    pending: and(pending, gt(directoryInvitation.expiresAt, now)),
    expired: or(
      eq(directoryInvitation.status, "expired"),
      and(pending, lte(directoryInvitation.expiresAt, now)),
    ),
    accepted: eq(directoryInvitation.status, "accepted"),
    revoked: eq(directoryInvitation.status, "revoked"),
  };
  return or(...statuses.map((status) => conditions[status] ?? sql`false`));
}
