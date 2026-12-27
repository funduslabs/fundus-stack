import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderChanges } from "../interfaces/IIdentityProviderChanges.ts";
import { findIdentityProviderByClient } from "../repositories/findIdentityProviderByClient.ts";
import { identityProviderTakenError } from "./identityProviderTakenError.ts";

/**
 * Refuses a change of the issuer or the client id to those of another
 * identity provider of the organization (`409` `conflict`).
 *
 * @param transaction - The transaction of the change.
 * @param current - The provider as stored.
 * @param changes - The columns the change sets.
 * @returns Nothing, or the `409`.
 */
export async function assertClientAvailable(
  transaction: ITenantTransaction,
  current: IIdentityProvider,
  changes: IIdentityProviderChanges,
): Promise<IResult<void, IRequestError>> {
  if (changes.issuer === undefined && changes.clientId === undefined) return ok(undefined);
  const holder = await findIdentityProviderByClient(transaction, {
    issuer: changes.issuer ?? current.issuer,
    clientId: changes.clientId ?? current.clientId,
  });
  return holder === undefined || holder.id === current.id ? ok(undefined) : err(identityProviderTakenError());
}
