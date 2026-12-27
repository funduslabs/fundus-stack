import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  type IOperationResult,
  type IRequestError,
  parseFilters,
  readListPage,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IListSecretSourcesRequest } from "../interfaces/IListSecretSourcesRequest.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import { listSecretSourceRows } from "../repositories/listSecretSourceRows.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { permittedSourceTenantOf } from "./permittedSourceTenantOf.ts";
import { searchOf } from "./searchOf.ts";
import { toSecretSourceResource } from "./toSecretSourceResource.ts";

/**
 * `listSecretSources`: the sources of the organization.
 *
 * @param context - The context of the request.
 * @param input - The validated query.
 * @returns A page of `secret-sources`.
 */
export async function listSecretSourcesHandler(
  context: IRequestContext,
  input: IListSecretSourcesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { query } = input;
  const tenant = await permittedSourceTenantOf(context);
  if (!tenant.isOk) return tenant;
  const search = searchOf(parseFilters(query));
  const page = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "name", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) =>
          listSecretSourceRows(transaction, { ...(search === undefined ? {} : { search }), ...request }),
        valueOf: sortValueOf,
      }),
  });
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { query, page: page.value, toResource: toSecretSourceResource }));
}

/** The value of a sort field of a source, for the cursor of a page. */
function sortValueOf(source: ISecretSource, field: string): string {
  if (field === "name") return source.name;
  return field === "createdAt" ? source.createdAt.toISOString() : source.id;
}
