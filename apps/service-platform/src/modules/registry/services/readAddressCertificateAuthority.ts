import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import { findAddressCertificateAuthority } from "../repositories/findAddressCertificateAuthority.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Reads one certificate authority of an address of the calling service (`callingServiceOf`, else
 * `403`); a missing one, one of another service or of another organization,
 * is `404`.
 *
 * @param context - The request context.
 * @param input - The id of the entry.
 * @returns The entry, or why it is not answered.
 */
export async function readAddressCertificateAuthority(
  context: IRequestContext,
  input: { readonly addressCertificateAuthorityId: string },
): Promise<IResult<IAddressCertificateAuthority, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  const addressCertificateAuthority = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findAddressCertificateAuthority(transaction, { service: service.value, ...input }),
  });
  return addressCertificateAuthority === undefined
    ? err(notFoundError("The certificate authority of the address"))
    : ok(addressCertificateAuthority);
}
