import { isDeepStrictEqual } from "node:util";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderChanges } from "../interfaces/IIdentityProviderChanges.ts";
import type { IIdentityProviderUpdatePlan } from "../interfaces/IIdentityProviderUpdatePlan.ts";
import type { IIdentityProvidersUpdateDocument } from "../interfaces/IIdentityProvidersUpdateDocument.ts";

/**
 * The columns an update document changes, apart from the client secret,
 * and the names of the changed attributes; attributes equal to the stored
 * ones change nothing.
 *
 * @param current - The provider as stored.
 * @param attributes - The attributes of the update document.
 * @returns The changed columns and the names of the changed attributes.
 */
export function identityProviderChangesOf(
  current: IIdentityProvider,
  attributes: IIdentityProvidersUpdateDocument["data"]["attributes"],
): IIdentityProviderUpdatePlan {
  const changes: IIdentityProviderChanges = {
    ...(differs(attributes.name, current.name) ? { name: attributes.name } : {}),
    ...(differs(attributes.issuer, current.issuer) ? { issuer: attributes.issuer } : {}),
    ...(differs(attributes.clientId, current.clientId) ? { clientId: attributes.clientId } : {}),
    ...(differs(attributes.scopes, current.scopes) ? { scopes: attributes.scopes } : {}),
    ...(differs(attributes.emailDomains, current.emailDomains)
      ? { emailDomains: attributes.emailDomains }
      : {}),
    ...(differs(attributes.status, current.status) ? { status: attributes.status } : {}),
  };
  return { changes, changed: Object.keys(changes) };
}

/** Whether a member of the document is given and differs from the stored value. */
function differs<TValue>(value: TValue | undefined, stored: TValue): value is TValue {
  return value !== undefined && !isDeepStrictEqual(value, stored);
}
