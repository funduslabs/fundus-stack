import { z } from "zod";

/** Limits of passwordless sign-in. */
export const signInConfigSchema = z
  .object({
    /** Wrong codes (email, authenticator or recovery) before a sign-in fails. */
    maxAttempts: z.number().int().positive().default(5),
    /** How many times the email code of one sign-in can be sent again. */
    maxResends: z.number().int().nonnegative().default(3),
  })
  .prefault({});
