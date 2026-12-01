import type { PlatformClient } from "../../interfaces/PlatformClient.ts";

/** The platform client the hooks use, and whose answers their cache holds. */
export interface PlatformClientScope {
  /** A client with `moduleFetch(usePlatform().fetch)` in a module. */
  readonly client: PlatformClient;
  /** The tenant of the session. */
  readonly tenantId: string;
  /**
   * The signed-in principal (`usr_…`). Answers depend on its permissions,
   * so cached answers of one principal are never shown to another.
   */
  readonly principalId: string;
}
