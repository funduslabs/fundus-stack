import { FundusError } from "@fundusstack/core";
import type { Principal } from "./types.ts";

/**
 * Permissions are `resource:action` strings, e.g. `audit_log:read`.
 * Grants may use wildcards: `audit_log:*` or `*`.
 */
export type Permission = `${string}:${string}`;
export type Grant = Permission | `${string}:*` | "*";

export interface PolicyDefinition<TRole extends string = string> {
  roles: Record<TRole, readonly Grant[]>;
}

export interface Policy {
  /** All grants a principal holds through its roles. Unknown roles grant nothing. */
  grantsFor(principal: Pick<Principal, "roles">): Grant[];
  can(principal: Pick<Principal, "roles">, permission: Permission): boolean;
  /** Throws a `forbidden` {@link FundusError} unless the principal holds the permission. */
  assert(principal: Pick<Principal, "roles">, permission: Permission): void;
}

function matches(grant: Grant, permission: Permission): boolean {
  if (grant === "*" || grant === permission) return true;
  if (grant.endsWith(":*")) return permission.startsWith(grant.slice(0, -1));
  return false;
}

/** Role-based access control shared by all products. */
export function definePolicy<TRole extends string>(definition: PolicyDefinition<TRole>): Policy {
  const roles: Record<string, readonly Grant[]> = definition.roles;

  const grantsFor: Policy["grantsFor"] = (principal) =>
    principal.roles.flatMap((role) => (Object.hasOwn(roles, role) ? (roles[role] ?? []) : []));

  const can: Policy["can"] = (principal, permission) =>
    grantsFor(principal).some((grant) => matches(grant, permission));

  return {
    grantsFor,
    can,
    assert(principal, permission) {
      if (!can(principal, permission)) {
        throw new FundusError("forbidden", `Missing permission "${permission}"`, {
          details: { permission },
        });
      }
    },
  };
}
