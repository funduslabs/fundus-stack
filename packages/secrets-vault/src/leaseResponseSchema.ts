import { z } from "zod";
import type { LeaseResponse } from "./interfaces/LeaseResponse.ts";

/** The part of a leased read or a renewal the provider uses. */
export const leaseResponseSchema: z.ZodType<LeaseResponse> = z.object({
  lease_id: z.string().min(1),
  lease_duration: z.number().nonnegative(),
  renewable: z.boolean(),
  data: z.record(z.string(), z.unknown()).nullish(),
});
