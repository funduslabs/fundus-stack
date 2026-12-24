/**
 * An assertion that the service for demos signs for the token endpoint.
 */
export interface DemoAssertionInput {
  /** The name of the key it signs with (`testServiceKey`); `demo` when absent. */
  readonly key?: string;
  /** The person it acts for and the tenant, for the jwt-bearer grant; the service itself when absent. */
  readonly person?: { readonly userId: string; readonly tenantId: string };
  /** The address it is signed for (`aud`); the internal address when absent. */
  readonly address?: string;
}
