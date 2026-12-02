import { z } from "zod";

/**
 * The decrypted `state`; see `AuthorizationStatePayload`.
 */
export const authorizationStateSchema = z.object({
  id: z.string().min(1),
  iss: z.string(),
  cid: z.string(),
  ru: z.string(),
  res: z.string().optional(),
  te: z.string(),
  isr: z.boolean(),
  cv: z.string(),
  exp: z.number(),
  ctx: z.string().optional(),
});
