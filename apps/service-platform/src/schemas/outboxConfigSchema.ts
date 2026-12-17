import { z } from "zod";

/** The outbox of state changes: events and SpiceDB relationship writes. */
export const outboxConfigSchema = z
  .object({
    /** How many messages one replica claims at once. */
    batchSize: z.number().int().positive().default(20),
    /** Attempts before a message is set aside as `dead`. */
    maxAttempts: z.number().int().positive().default(10),
  })
  .prefault({});
