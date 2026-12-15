import type { SecretResolver } from "@fundusstack/secrets";
import type { PseudonymKeyInput } from "./PseudonymKeyInput.ts";

/** How `createSecretPseudonymKeys` finds a tenant's key. */
export interface SecretPseudonymKeysInput {
  /** Resolves `vault://` and `azkv://` references (`createSecretResolver`). */
  readonly resolver: SecretResolver;
  /**
   * The secret reference of one key version, from the product
   * configuration, e.g. `vault://secret/mcp-gateway/pseudonym-keys/<tenantId>#v<version>`.
   */
  referenceOf(input: PseudonymKeyInput): string;
  /** How long a resolved key is kept in memory, in milliseconds; default 5 minutes, at most until its `expiresAt`. */
  readonly cacheMs?: number;
}
