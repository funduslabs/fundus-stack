import type { AssociatedData } from "../interfaces/AssociatedData.ts";
import type { OAuthGrantOwner } from "./interfaces/OAuthGrantOwner.ts";

/**
 * The associated data of a `state`: the person who started, so the
 * callback only works in their session.
 */
export function stateAssociatedDataOf(owner: OAuthGrantOwner): AssociatedData {
  return { tenantId: owner.tenantId, principalId: owner.principalId, use: "oauth_state" };
}
