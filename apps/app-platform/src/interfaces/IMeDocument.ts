/** The parts of `GET /auth/me?include=effectivePermissions` the host reads. */
export interface IMeDocument {
  /** The signed-in user, with the effective permissions as relationship. */
  readonly data: {
    readonly id: string;
    readonly attributes: { readonly displayName?: string; readonly locale?: string };
    readonly relationships?: {
      readonly effectivePermissions?: { readonly data?: readonly { readonly id: string }[] };
    };
  };
}
