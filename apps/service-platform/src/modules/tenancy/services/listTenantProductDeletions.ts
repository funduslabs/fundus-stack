import type { IResult } from "@fundusstack/platform-sdk/core";
import {
  type IListPage,
  pageRowsInMemory,
  readListPage,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { useDatabase } from "../../../clients/useDatabase.ts";
import { findTenantsByIds } from "../../../repositories/findTenantsByIds.ts";
import { listAllProductDeletions } from "../../../repositories/listAllProductDeletions.ts";
import type { IListTenantProductDeletionsRequest } from "../interfaces/IListTenantProductDeletionsRequest.ts";
import type { IPendingProductDeletion } from "../interfaces/IPendingProductDeletion.ts";
import { pendingProductDeletionSortValueOf } from "./pendingProductDeletionSortValueOf.ts";

/**
 * Lists the disabled products of every tenant whose data waits to be
 * deleted, the longest disabled first (operators). A product enabled again
 * or whose data was deleted is not listed.
 *
 * @param query - The page of the request.
 * @returns The page, or why the query was refused, e.g. a bad cursor.
 */
export async function listTenantProductDeletions(
  query: IListTenantProductDeletionsRequest["query"],
): Promise<IResult<IListPage<IPendingProductDeletion>, IRequestError>> {
  const deletions = await listAllProductDeletions();
  const tenants = await findTenantsByIds(useDatabase(), [
    ...new Set(deletions.map((deletion) => deletion.tenantId)),
  ]);
  const rows = deletions.flatMap((deletion) => {
    const tenant = tenants.find((candidate) => candidate.id === deletion.tenantId);
    return tenant === undefined ? [] : [{ deletion, tenant }];
  });
  return readListPage({
    query,
    sortable: [],
    defaultSort: [{ field: "disabledAt", direction: "ascending" }],
    timestampFields: ["disabledAt"],
    readRows: async (request) =>
      pageRowsInMemory({ rows, request, valueOf: pendingProductDeletionSortValueOf }),
    valueOf: pendingProductDeletionSortValueOf,
  });
}
