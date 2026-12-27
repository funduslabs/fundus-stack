import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { ILockCurrentIdentityProviderArgs } from "../interfaces/ILockCurrentIdentityProviderArgs.ts";
import { lockIdentityProvider } from "../repositories/lockIdentityProvider.ts";
import { toIdentityProviderResource } from "./toIdentityProviderResource.ts";

/**
 * Locks the identity provider a change names (`lockIdentityProvider`) and
 * checks that the caller saw its current version: a missing provider is
 * `404`, a stale `If-Match` `412`.
 *
 * @param tenant - The tenant of the request, whose address is part of the resource.
 * @param transaction - The transaction of the change.
 * @param input - The provider and the `If-Match` of the request.
 * @returns The locked provider, or why the change is refused.
 */
export async function lockCurrentIdentityProvider(
  tenant: ITenant,
  transaction: ITenantTransaction,
  input: ILockCurrentIdentityProviderArgs,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  const current = await lockIdentityProvider(transaction, input);
  if (current === undefined) return err(notFoundError("The identity provider"));
  const fresh = checkIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toIdentityProviderResource(tenant, current)),
  });
  return fresh.isOk ? ok(current) : fresh;
}
