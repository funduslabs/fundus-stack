import type { IResult } from "@fundusstack/core";
import { readListPage, type IListPage, type IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { ListDelegationsInput } from "../interfaces/ListDelegationsInput.ts";
import { delegationSortValueOf } from "./delegationSortValueOf.ts";
import { listDelegationRows } from "../repositories/listDelegationRows.ts";

/**
 * Lists the delegations of a user that have not expired, oldest first.
 *
 * @param context - The context of the request.
 * @param input - The user and the query of the page.
 * @returns The page, or why it cannot be listed.
 */
export async function listDelegations(
  context: RequestContext,
  input: ListDelegationsInput,
): Promise<IResult<IListPage<Delegation>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
