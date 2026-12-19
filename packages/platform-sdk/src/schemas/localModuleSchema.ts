import { z } from "zod";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";

/** zod schema of a `local-modules` resource: its attributes with `id`. */
export const localModuleSchema: z.ZodType<ILocalModule> = z.object({
  id: z.string(),
  slug: z.string().exactOptional(),
  url: z.string().exactOptional(),
  isEnabled: z.boolean().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
