import type { IOAuthClientCredentials } from "./IOAuthClientCredentials.ts";

/**
 * A stored client whose secret to move to the active key, for `reEncryptClientSecret`.
 */
export interface IReEncryptClientSecretArgs {
  /** The stored client. */
  readonly client: IOAuthClientCredentials;
  /** The tenant its secret is bound to. */
  readonly tenantId: string;
}
