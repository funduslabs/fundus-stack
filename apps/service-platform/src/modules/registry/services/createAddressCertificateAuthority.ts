import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { ICreateAddressCertificateAuthorityArgs } from "../interfaces/ICreateAddressCertificateAuthorityArgs.ts";
import { insertAddressCertificateAuthority } from "../repositories/insertAddressCertificateAuthority.ts";
import { addressCertificateAuthorityOriginTakenError } from "./addressCertificateAuthorityOriginTakenError.ts";
import { addressOriginOf } from "./addressOriginOf.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Registers the certificate authority of an `https` origin for the
 * organization, always for the service of the calling credential
 * (`callingServiceOf`, else `403`), and emits
 * `platform.address_certificate_authority.created`. From the next call on,
 * the proxy trusts it, and no other authority, for this origin; `null`
 * leaves it to the public ones. With `isBlocked` it calls the origin no
 * longer. A value
 * that is no usable origin or authority is `422`; an origin that has an
 * entry in the organization is `409` `conflict`, whichever service
 * registered it.
 *
 * @param context - The request context.
 * @param input - The attributes of the new entry.
 * @returns The entry as stored, or why it was refused.
 */
export async function createAddressCertificateAuthority(
  context: IRequestContext,
  input: ICreateAddressCertificateAuthorityArgs,
): Promise<IResult<IAddressCertificateAuthority, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  const origin = addressOriginOf(input.origin);
  if (!origin.isOk) return origin;
  const { certificateAuthority, isBlocked = false } = input;
  const usable = assertCustomerServiceTarget({
    url: undefined,
    certificateAuthority: certificateAuthority ?? undefined,
  });
  if (!usable.isOk) return usable;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const created = await insertAddressCertificateAuthority(transaction, {
        id: createUuidV7(),
        service: service.value,
        origin: origin.value,
        certificateAuthority,
        isBlocked,
      });
      if (created === undefined) return err(addressCertificateAuthorityOriginTakenError());
      await emitEvent(transaction, {
        type: "platform.address_certificate_authority.created",
        actor: principalActorOf(context),
        data: {
          addressCertificateAuthorityId: created.id,
          service: created.service,
          origin: created.origin,
        },
      });
      return ok(created);
    },
  });
}
