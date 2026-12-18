import { z } from "zod";

/**
 * The decrypted `state`; see `AuthorizationStatePayload`.
 */
export const authorizationStateSchema: z.ZodObject<{
  id: z.ZodString;
  iss: z.ZodString;
  cid: z.ZodString;
  ru: z.ZodString;
  res: z.ZodOptional<z.ZodString>;
  te: z.ZodString;
  isr: z.ZodBoolean;
  cv: z.ZodString;
  exp: z.ZodNumber;
  ctx: z.ZodOptional<z.ZodString>;
}> = z.object({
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
