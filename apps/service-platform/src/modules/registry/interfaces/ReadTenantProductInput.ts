import type { ActiveUsersCounter } from "./ActiveUsersCounter.ts";
import type { TenantProductInput } from "./TenantProductInput.ts";

/**
 * The product of a tenant to read.
 */
export interface ReadTenantProductInput extends TenantProductInput {
  /** Counts the active users of an enabled product. */
  readonly countActiveUsers: ActiveUsersCounter;
}
