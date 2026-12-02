import { z } from "zod";

/**
 * The decrypted `state`; see `AuthorizationStatePayload`.
 */
export const authorizationStateSchema = z.object({
  iss: z.string(),
  cid: z.string(),
  ru: z.string(),
  res: z.string().optional(),
  cv: z.string(),
  exp: z.number(),
  ctx: z.string().optional(),
});
