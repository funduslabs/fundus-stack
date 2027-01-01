import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { IUpdateAddressCertificateAuthorityArgs } from "../interfaces/IUpdateAddressCertificateAuthorityArgs.ts";
import { toAddressCertificateAuthorityResource } from "./toAddressCertificateAuthorityResource.ts";
import { findAddressCertificateAuthority } from "../repositories/findAddressCertificateAuthority.ts";
import { updateAddressCertificateAuthorityRow } from "../repositories/updateAddressCertificateAuthorityRow.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { addressCertificateAuthorityChangesOf } from "./addressCertificateAuthorityChangesOf.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Changes the certificate authority of an address of the calling service, or
 * blocks or unblocks the address (the origin never changes); the proxy takes
 * it with the next call. Emits
 * `platform.address_certificate_authority.updated` with what changed; nothing
 * when nothing changed. Only with the credential of a service (`403`); a
 * missing entry, or one of another service, is `404`, an authority that
 * cannot be used `422`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The entry, the update document and `If-Match`.
 * @returns The entry as stored, or why the change was refused.
 */
export async function updateAddressCertificateAuthority(
  context: IRequestContext,
  input: IUpdateAddressCertificateAuthorityArgs,
): Promise<IResult<IAddressCertificateAuthority, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { data } = input.document;
  const document = checkDocumentId({ documentId: data.id, resourceId: input.addressCertificateAuthorityId });
  if (!document.isOk) return document;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  const certificateAuthority = data.attributes?.certificateAuthority ?? undefined;
  const usable = assertCustomerServiceTarget({ url: undefined, certificateAuthority });
  if (!usable.isOk) return usable;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      changeAddressCertificateAuthority(context, transaction, { ...input, service: service.value }),
  });
}

/** The change in the transaction of the tenant. */
async function changeAddressCertificateAuthority(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateAddressCertificateAuthorityArgs & { readonly service: string },
): Promise<IResult<IAddressCertificateAuthority, IRequestError>> {
  const { service, addressCertificateAuthorityId } = input;
  const current = await findAddressCertificateAuthority(transaction, {
    service,
    addressCertificateAuthorityId,
    isLocked: true,
  });
  if (current === undefined) return err(notFoundError("The certificate authority of the address"));
  const currentEtag = computeEtag(toAddressCertificateAuthorityResource(current));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const plan = addressCertificateAuthorityChangesOf(current, input.document.data);
  if (plan.changed.length === 0) return ok(current);
  const addressCertificateAuthority = await updateAddressCertificateAuthorityRow(transaction, {
    addressCertificateAuthorityId: current.id,
    changes: plan.changes,
  });
  if (!addressCertificateAuthority.isOk) return addressCertificateAuthority;
  await emitEvent(transaction, {
    type: "platform.address_certificate_authority.updated",
    actor: principalActorOf(context),
    data: {
      addressCertificateAuthorityId: current.id,
      service: current.service,
      origin: current.origin,
      changed: plan.changed,
    },
  });
  return addressCertificateAuthority;
}
