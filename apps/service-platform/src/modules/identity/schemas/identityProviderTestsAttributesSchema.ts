import { z } from "zod";

/**
 * The OpenAPI component `IdentityProviderTestsAttributes`.
 */
export const identityProviderTestsAttributesSchema = z.object({
  /**
   * Whether every check passed.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isPassed: z.boolean(),
  /**
   * Every check, in this order: `discovery`, `issuer`, `endpoints`, `signing_keys`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  checks: z.array(
    z.object({
      name: z.enum(["discovery", "issuer", "endpoints", "signing_keys"]),
      isPassed: z.boolean(),
      reason: z
        .enum([
          "unreachable",
          "invalid_document",
          "issuer_mismatch",
          "missing_endpoints",
          "unusable_endpoints",
          "invalid_key_set",
          "no_signing_keys",
          "not_checked",
        ])
        .nullable(),
    }),
  ),
});
