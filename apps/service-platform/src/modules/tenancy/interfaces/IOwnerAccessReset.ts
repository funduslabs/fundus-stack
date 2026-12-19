/**
 * What a break-glass reset did: reset an owner's authenticator apps and
 * sessions, or invited a new owner (the token is for the mail sent after
 * the commit).
 */
export type IOwnerAccessReset =
  | { readonly kind: "reset"; readonly userId: string; readonly deletedFactorIds: readonly string[] }
  | { readonly kind: "invited"; readonly invitationId: string; readonly token: string };
