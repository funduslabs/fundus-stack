import { z } from "zod";
import type { IIdempotencyRecord } from "../interfaces/IIdempotencyRecord.ts";

/** zod schema of an {@link IIdempotencyRecord} as a store keeps it in JSON. */
export const idempotencyRecordSchema: z.ZodType<IIdempotencyRecord> = z.object({
  fingerprint: z.string(),
  state: z.enum(["processing", "completed"]),
  status: z.number().int().exactOptional(),
  headers: z.array(z.tuple([z.string(), z.string()])).exactOptional(),
  body: z.string().exactOptional(),
  isWithheld: z.boolean().exactOptional(),
  expiresAt: z.number(),
});
