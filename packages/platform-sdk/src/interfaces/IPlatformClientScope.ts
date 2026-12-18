import type { IPlatformClient } from "./IPlatformClient.ts";

/** The platform client the hooks use, and whose answers their cache holds. */
export interface IPlatformClientScope {
  /** A client with `moduleFetch(usePlatform().fetch)` in a module. */
  readonly client: IPlatformClient;
  /** The tenant of the session. */
  readonly tenantId: string;
  /**
   * The signed-in principal. Answers depend on its permissions,
   * so cached answers of one principal are never shown to another.
   */
  readonly principalId: string;
}
