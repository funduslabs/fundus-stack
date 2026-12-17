import { z } from "zod";

/** Request limits; counted in windows of `durations.rateLimitWindow`. */
export const rateLimitsConfigSchema = z
  .object({
    /** Requests per client address and window. */
    requestsPerClient: z.number().int().positive().default(600),
    /** Sign-ins started per email address within `durations.signInAddressWindow`. */
    signInsPerAddress: z.number().int().positive().default(5),
  })
  .prefault({});
