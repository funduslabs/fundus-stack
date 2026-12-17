import { z } from "zod";
import { publicJwkSchema } from "../../../shared/clientKeys/publicJwkSchema.ts";

/**
 * The OpenAPI component `ServiceAccountCredentialsCreateDocument`: a
 * `key` needs its `publicKey`, a `secret` has none.
 */
export const serviceAccountCredentialsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("service-account-credentials"),
    attributes: z
      .object({
        kind: z.enum(["secret", "key"]),
        name: z.string().min(1).max(120),
        /**
         * Required for a `key`, not allowed for a `secret`.
         */
        publicKey: publicJwkSchema.optional(),
      })
      .refine((attributes) => (attributes.kind === "key") === (attributes.publicKey !== undefined), {
        message: "A key needs publicKey, a secret has none.",
        path: ["publicKey"],
      }),
  }),
});
