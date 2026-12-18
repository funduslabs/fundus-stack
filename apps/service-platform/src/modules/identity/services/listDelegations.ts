import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { ListDelegationsInput } from "../interfaces/ListDelegationsInput.ts";
import { delegationSortValueOf } from "./delegationSortValueOf.ts";
import { listDelegationRows } from "../repositories/listDelegationRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the delegations of a user that have not expired, oldest first.
 */
export async function listDelegations(
  context: RequestContext,
  input: ListDelegationsInput,
): Promise<ListPage<Delegation>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: [],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) => listDelegationRows(transaction, { ...request, subjectId: input.userId }),
        valueOf: delegationSortValueOf,
      }),
  });
}
