import type { Actor } from "@fundusstack/core";
import type { Tenant } from "../interfaces/Tenant.ts";

/**
 * A break-glass reset of a tenant owner's access, by an operator or a
 * server command.
 */
export interface TenantOwnerAccessResetInput {
  /** The tenant. */
  readonly tenant: Tenant;
  /** Address of the owner, or of the new owner to invite. */
  readonly email: string;
  /** `actor` of the events: the operator, or `system` for a server command. */
  readonly actor: Actor;
}
