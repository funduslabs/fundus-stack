import { z } from "zod";

/** Limits of browser sessions. */
export const sessionsConfigSchema = z
  .object({
    /** Wrong codes at `reauthenticate` before the session is revoked. */
    maxReauthenticationFailures: z.number().int().positive().default(5),
  })
  .prefault({});
