import { FundusError } from "@fundusstack/core";
import type { AuthorizePathInput } from "./interfaces/AuthorizePathInput.ts";
import type { VaultMountConfig } from "./interfaces/VaultMountConfig.ts";
import { isVaultSegment } from "./isVaultSegment.ts";

/**
 * Checks, before Vault is called, that the tenant may use this Vault, that
 * the mount is configured and that the path lies under the mount's prefix
 * for the tenant. Returns the mount's configuration; anything else is
 * `secret_forbidden`.
 *
 * @param input - The Vault configuration, the tenant, the mount and path asked for, and the subject named in errors.
 * @returns The configuration of the mount; `secret_forbidden` is thrown when the tenant, mount or path is not allowed.
 */
export function authorizePath(input: AuthorizePathInput): VaultMountConfig {
  const { config, tenantId } = input;
  const mount = Object.hasOwn(config.mounts, input.mount) ? config.mounts[input.mount] : undefined;
  const tenantAllowed = config.tenants === "*" || config.tenants.includes(tenantId);
  if (!tenantAllowed || mount === undefined || !input.path.startsWith(prefixFor(mount, tenantId))) {
    throw new FundusError("secret_forbidden", `The tenant may not read "${input.subject}".`, {
      status: 403,
      details: { subject: input.subject, tenantId },
    });
  }
  return mount;
}

/** The mount's path prefix for a tenant; one no path starts with when the tenant id cannot be a segment. */
function prefixFor(mount: VaultMountConfig, tenantId: string): string {
  if (mount.pathPrefix === undefined) return "";
  if (!mount.pathPrefix.includes("{tenantId}")) return mount.pathPrefix;
  return isVaultSegment(tenantId) ? mount.pathPrefix.replaceAll("{tenantId}", tenantId) : "/";
}
