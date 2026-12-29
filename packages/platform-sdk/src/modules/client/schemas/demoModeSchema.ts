import { z } from "zod";
import type { IDemoMode } from "../interfaces/IDemoMode.ts";

/** zod schema of a `demo-modes` resource: its attributes with `id`. */
export const demoModeSchema: z.ZodType<IDemoMode> = z.object({
  id: z.string(),
  isActive: z.boolean(),
  offFeatures: z.array(z.string()),
  contactUrl: z.string().exactOptional(),
  isContactReported: z.boolean().exactOptional(),
  handedOverAt: z.iso.datetime().exactOptional(),
  peopleCount: z.int().min(0).exactOptional(),
});
