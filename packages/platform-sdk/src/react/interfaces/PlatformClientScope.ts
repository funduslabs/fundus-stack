import type { PlatformClient } from "../../interfaces/PlatformClient.ts";

/** The platform client the hooks use, and the tenant their cached answers belong to. */
export interface PlatformClientScope {
  /** A client with `moduleFetch(usePlatform().fetch)` in a module. */
  readonly client: PlatformClient;
  /** The tenant of the session; the first part of every query key after `fundus-platform`. */
  readonly tenantId: string;
}
