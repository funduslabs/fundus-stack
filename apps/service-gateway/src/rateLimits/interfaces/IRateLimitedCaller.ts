/** Who a request counts for: an authenticated credential, with its tenant if it has one, or a client address. */
export type IRateLimitedCaller =
  | {
      /** The hash of the credential the gateway exchanged for a JWT. */
      readonly credentialHash: string;
      /** The tenant of the caller; none for an operator. */
      readonly tenantId?: string;
    }
  | {
      /** The address of a client without a credential that authenticates anybody. */
      readonly clientAddress: string;
      /** Whether the gateway refuses the request itself; such requests have a counter of their own. */
      readonly isRefused?: boolean;
    };
