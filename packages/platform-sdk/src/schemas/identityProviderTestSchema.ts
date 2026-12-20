import { z } from "zod";
import type { IIdentityProviderTest } from "../interfaces/IIdentityProviderTest.ts";

/** zod schema of an `identity-provider-tests` resource: its attributes with `id`. */
export const identityProviderTestSchema: z.ZodType<IIdentityProviderTest> = z.object({
  id: z.string(),
  isPassed: z.boolean(),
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
