import { z } from "zod";
import { signInsDocumentSchema } from "./signInsDocumentSchema.ts";

/**
 * Response 201 of `createSignIn`: a single sign-on names the authorization
 * request at the identity provider in `meta.redirectUri`.
 */
export const createSignInResponse201Schema = z.intersection(
  signInsDocumentSchema,
  z.object({
    meta: z.object({ redirectUri: z.url() }).optional(),
  }),
);
