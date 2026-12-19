import { FundusError } from "@fundusstack/core";
import type { AuthorizeSecretInput } from "./interfaces/AuthorizeSecretInput.ts";
import type { AzureVaultConfig } from "./interfaces/AzureVaultConfig.ts";

/**
 * Tenant ids `{tenantId}` can stand for: lower-case letters and digits,
 * single `_` between them. Written with `-` for `_`, such an id never
 * holds `--`, so the `--` after it ends it unambiguously.
 */
const TENANT_SEGMENT_PATTERN = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/**
 * Checks, before Key Vault is called, that the vault is configured, that
 * the tenant may read it and that the secret name starts with the vault's
 * prefix for the tenant. Key Vault names are case-insensitive, so the
 * names are compared in lower case. Returns the vault's configuration;
 * anything else is `secret_forbidden`.
 *
 * @param input - The provider configuration, the tenant, the vault and secret name asked for, and the subject named in errors.
 * @returns The configuration of the vault; `secret_forbidden` is thrown when the vault, tenant or name is not allowed.
 */
export function authorizeSecret(input: AuthorizeSecretInput): AzureVaultConfig {
  const { config, tenantId } = input;
  const name = input.vault.toLowerCase();
  const vault = Object.hasOwn(config.vaults, name) ? config.vaults[name] : undefined;
  const tenantAllowed = vault !== undefined && (vault.tenants === "*" || vault.tenants.includes(tenantId));
  const prefix = vault === undefined ? undefined : prefixFor(vault, tenantId);
  if (!tenantAllowed || prefix === undefined || !input.secret.toLowerCase().startsWith(prefix)) {
    throw new FundusError("secret_forbidden", `The tenant may not read "${input.subject}".`, {
      status: 403,
      details: { subject: input.subject, tenantId },
    });
  }
  return vault;
}

/** The vault's secret prefix for a tenant in lower case; `undefined` when the tenant id cannot fill it. */
function prefixFor(vault: AzureVaultConfig, tenantId: string): string | undefined {
  if (vault.secretPrefix === undefined) return "";
  if (!vault.secretPrefix.includes("{tenantId}")) return vault.secretPrefix.toLowerCase();
  if (!TENANT_SEGMENT_PATTERN.test(tenantId)) return undefined;
  return vault.secretPrefix.toLowerCase().replaceAll("{tenantid}", tenantId.replaceAll("_", "-"));
}
