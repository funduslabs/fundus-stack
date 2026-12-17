import { and, asc, desc, eq, gt, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationListQuery } from "../interfaces/InvitationListQuery.ts";
import type { InvitationSortField } from "../interfaces/InvitationSortField.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";
import { invitationSortColumns } from "./invitationSortColumns.ts";

/**
 * Reads the invitations of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listInvitationRows(
  transaction: TenantTransaction,
  input: InvitationListQuery,
): Promise<Invitation[]> {
  const columns = input.sort.map((field) => invitationSortColumns[field.field as InvitationSortField]);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value: field.field === "id" ? input.cursor?.[index] : sql`${input.cursor?.[index]}::timestamptz`,
          })),
        );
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
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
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
