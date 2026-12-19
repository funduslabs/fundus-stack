import { z } from "zod";

/**
 * The OpenAPI component `AuthorizationDecisionsCreateDocument`.
 */
export const authorizationDecisionsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("authorization-decisions"),
    attributes: z.object({
      isApproved: z.boolean(),
    }),
  }),
});
