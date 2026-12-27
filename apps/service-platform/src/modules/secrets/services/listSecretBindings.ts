import type { IResult } from "@fundusstack/platform-sdk/core";
import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import { type IListPage, type IRequestError, parseFilters, readListPage } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { lookupListVisibility } from "../../../services/lookupListVisibility.ts";
import { readVisibleRows } from "../../../services/readVisibleRows.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListSecretBindingsRequest } from "../interfaces/IListSecretBindingsRequest.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import type { ISecretPlaceName } from "../interfaces/ISecretPlaceName.ts";
import type { ISecretBindingFilters } from "../interfaces/ISecretBindingFilters.ts";
import { listSecretBindingRows } from "../repositories/listSecretBindingRows.ts";

/** The permission that decides which bindings a list shows. */
const VIEW = { resourceType: "secrets/binding", permission: "view" } as const;

/**
 * Lists the bindings the caller may see: a service its own, a person those
 * of the secrets it may see.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns A page of bindings.
 */
export async function listSecretBindings(
  context: IRequestContext,
  query: IListSecretBindingsRequest["query"],
): Promise<IResult<IListPage<ISecretBinding>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const visibility = await lookupListVisibility(context, VIEW);
  if (!visibility.isOk) return visibility;
  const conditions = conditionsOf(parseFilters(query));
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) =>
          readVisibleRows(context, {
            ...VIEW,
            visibility: visibility.value,
            request,
            readRows: (rowsRequest, visibleIds) =>
              listSecretBindingRows(transaction, { ...conditions, visibleIds, ...rowsRequest }),
            valueOf: sortValueOf,
          }),
        valueOf: sortValueOf,
      }),
  });
}

/** The conditions of the `filter[…]` parameters. */
function conditionsOf(filters: Readonly<Record<string, readonly string[]>>): ISecretBindingFilters {
  return {
    ...(filters["secret"] === undefined ? {} : { secretIds: filters["secret"] }),
    ...(filters["reference"] === undefined ? {} : { places: filters["reference"].flatMap(placesOf) }),
    ...(filters["consumer"] === undefined ? {} : { consumers: filters["consumer"] }),
    ...(filters["object"] === undefined ? {} : { objects: filters["object"] }),
  };
}

/** The place a reference names; the query schema refused what is none. */
function placesOf(reference: string): ISecretPlaceName[] {
  const place = parseSecretUri(reference);
  return place === undefined ? [] : [place];
}

/** The value of a sort field of a binding, for the cursor of a page. */
function sortValueOf(binding: ISecretBinding, field: string): string {
  return field === "createdAt" ? binding.createdAt.toISOString() : binding.id;
}
