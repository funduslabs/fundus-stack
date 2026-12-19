import { z } from "zod";

/** Limits the platform counts itself; every request is limited by `service-gateway` (`gateway.rateLimits`). */
export const rateLimitsConfigSchema = z
  .object({
    /** Removed: `service-gateway` limits every request. */
    requestsPerClient: z
      .never({
        error:
          "platform.rateLimits.requestsPerClient is gone: service-gateway limits every request, set gateway.rateLimits.perClient.",
      })
      .optional(),
    /** Sign-ins started per email address within `durations.signInAddressWindow`. */
    signInsPerAddress: z.number().int().positive().default(5),
  })
  .prefault({});
