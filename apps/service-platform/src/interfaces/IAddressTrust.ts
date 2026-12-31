/** What the proxy may do at an origin of a tenant: nothing when it is blocked, else which authority it trusts there. */
export type IAddressTrust =
  | {
      /** No call of the tenant may be made to the origin. */
      readonly isBlocked: true;
    }
  | {
      /** Calls may be made. */
      readonly isBlocked: false;
      /** PEM of the authority registered for the origin; `null` for the public ones. */
      readonly certificateAuthority: string | null;
    };
