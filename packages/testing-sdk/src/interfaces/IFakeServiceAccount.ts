import type { IFakeCredential } from "./IFakeCredential.ts";

/**
 * A service account that a product created through the fake platform's API
 * (`POST /organization/service-accounts`), with its credentials. Its principal
 * of the same id signs in with a credential's secret.
 */
export interface IFakeServiceAccount {
  /** The id, also its `client_id` and the id of its principal. */
  readonly id: string;
  /** Its organisation. */
  readonly tenantId: string;
  /** Unique in the organisation. */
  readonly name: string;
  /** The user who owns it. */
  readonly ownerId: string;
  /** When it was created, RFC 3339. */
  readonly createdAt: string;
  /** The permissions given to it directly, as `<slug>.<name>`. */
  readonly permissions: Set<string>;
  /** Its credentials that are not revoked, by id. */
  readonly credentials: Map<string, IFakeCredential>;
}
