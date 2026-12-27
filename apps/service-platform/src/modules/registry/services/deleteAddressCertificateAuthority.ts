import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteAddressCertificateAuthorityArgs } from "../interfaces/IDeleteAddressCertificateAuthorityArgs.ts";
import { toAddressCertificateAuthorityResource } from "./toAddressCertificateAuthorityResource.ts";
import { deleteAddressCertificateAuthorityRow } from "../repositories/deleteAddressCertificateAuthorityRow.ts";
import { findAddressCertificateAuthority } from "../repositories/findAddressCertificateAuthority.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Removes the certificate authority of an address of the calling service and emits
 * `platform.address_certificate_authority.deleted`; its address answers `404` from the next
 * call on. Only with the credential of a service (`403`); a missing entry,
 * or one of another service, is `404`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The entry and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteAddressCertificateAuthority(
  context: IRequestContext,
  input: IDeleteAddressCertificateAuthorityArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const key = {
        service: service.value,
        addressCertificateAuthorityId: input.addressCertificateAuthorityId,
        isLocked: true,
      };
      const current = await findAddressCertificateAuthority(transaction, key);
      if (current === undefined) return err(notFoundError("The certificate authority of the address"));
      const currentEtag = computeEtag(toAddressCertificateAuthorityResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteAddressCertificateAuthorityRow(transaction, { addressCertificateAuthorityId: current.id });
      await emitEvent(transaction, {
        type: "platform.address_certificate_authority.deleted",
        actor: principalActorOf(context),
        data: { addressCertificateAuthorityId: current.id, service: current.service, origin: current.origin },
      });
      return ok(undefined);
    },
  });
}
