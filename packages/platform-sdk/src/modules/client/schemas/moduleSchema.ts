import { z } from "zod";
import type { IModule } from "../interfaces/IModule.ts";

/** zod schema of a `modules` resource: its attributes with `id`, the slug. */
export const moduleSchema: z.ZodType<IModule> = z.object({
  id: z.string(),
  name: z.string().exactOptional(),
  description: z.string().exactOptional(),
  source: z.enum(["installation", "tenant"]).exactOptional(),
  position: z.number().exactOptional(),
});
