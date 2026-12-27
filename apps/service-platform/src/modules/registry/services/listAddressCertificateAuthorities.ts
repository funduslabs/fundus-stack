import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { IListAddressCertificateAuthoritiesQuery } from "../interfaces/IListAddressCertificateAuthoritiesQuery.ts";
import { addressCertificateAuthoritySortValueOf } from "./addressCertificateAuthoritySortValueOf.ts";
import { listAddressCertificateAuthorityRows } from "../repositories/listAddressCertificateAuthorityRows.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Lists the certificate authorities of addresses the calling service registered in the
 * organization, sorted and paged; by default by origin. Only with the
 * credential of a service (`callingServiceOf`, else `403`); the entries of
 * other services are not listed.
 *
 * @param context - The request context.
 * @param query - The sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listAddressCertificateAuthorities(
  context: IRequestContext,
  query: IListAddressCertificateAuthoritiesQuery,
): Promise<IResult<IListPage<IAddressCertificateAuthority>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  return withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["origin", "createdAt"],
        defaultSort: [{ field: "origin", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          listAddressCertificateAuthorityRows(transaction, { service: service.value, ...request }),
        valueOf: addressCertificateAuthoritySortValueOf,
      }),
  });
}
