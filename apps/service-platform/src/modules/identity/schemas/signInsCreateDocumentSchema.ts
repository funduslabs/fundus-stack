import { z } from "zod";

/**
 * The OpenAPI component `SignInsCreateDocument`.
 */
export const signInsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("sign-ins"),
    attributes: z.object({
      email: z.email(),
      /**
       * `operator` signs in an operator: only on the operator address and only for addresses in `platform.operators`; MFA is always required.
       *
       * @default "user"
       */
      principalType: z.enum(["user", "operator"]).optional(),
    }),
  }),
});
