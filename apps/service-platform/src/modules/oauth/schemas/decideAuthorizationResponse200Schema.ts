import { z } from "zod";
import { authorizationsDocumentSchema } from "./authorizationsDocumentSchema.ts";

/**
 * Response 200 of `decideAuthorization`.
 */
export const decideAuthorizationResponse200Schema = z.intersection(
  authorizationsDocumentSchema,
  z.object({
    meta: z.object({
      redirectUri: z.url(),
    }),
  }),
);
