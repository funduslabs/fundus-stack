import { z } from "zod";

/**
 * The OpenAPI component `MfaFactorsCreateDocument`.
 */
export const mfaFactorsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("mfa-factors"),
    attributes: z.object({
      /**
       * Authenticator app (TOTP, RFC 6238). The only kind in v1.
       */
      kind: z.enum(["totp"]),
      /**
       * @example "Work phone"
       */
      name: z.string().min(1).max(120),
    }),
  }),
});
