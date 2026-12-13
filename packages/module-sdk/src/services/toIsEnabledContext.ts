import type { IIsEnabledContext } from "../interfaces/IIsEnabledContext.ts";
import type { IPluginRegistryContext } from "../interfaces/IPluginRegistryContext.ts";

/**
 * The argument of `isEnabled` for a user: copies of the principal and the
 * tenant and `has` over the permissions.
 * @param context The user of the registry.
 * @returns The frozen context.
 */
export function toIsEnabledContext({
  principal,
  tenant,
  permissions,
}: IPluginRegistryContext): IIsEnabledContext {
  const granted = new Set(permissions);
  return Object.freeze({
    principal: Object.freeze({ id: principal.id, type: principal.type, displayName: principal.displayName }),
    tenant: Object.freeze({ id: tenant.id, name: tenant.name }),
    permissions: Object.freeze({ has: (permission: string) => granted.has(permission) }),
  });
}
