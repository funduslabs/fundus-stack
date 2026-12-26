import type { IResult } from "@fundusstack/platform-sdk/core";
import { readListPage, type IListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IListDelegationsArgs } from "../interfaces/IListDelegationsArgs.ts";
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
  context: IRequestContext,
  input: IListDelegationsArgs,
): Promise<IResult<IListPage<IDelegation>, IRequestError>> {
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
