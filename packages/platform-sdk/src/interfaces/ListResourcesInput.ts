import type { Consistency } from "./Consistency.ts";

/** Input of `authz.listResources`. */
export interface ListResourcesInput {
  /** The resource type, e.g. `mcp_gateway/server`. */
  readonly type: string;
  /** The permission the subject holds on them. */
  readonly permission: string;
  /** `<type>:<id>` or `<type>:<id>#<relation>`; default: the caller. Naming one needs `platform.check_access`. */
  readonly subject?: string;
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: Consistency;
  /** Ids per request, 1 to 1000; default the platform's (100). */
  readonly pageSize?: number;
}
