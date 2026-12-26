import { z } from "zod";
import type { IPermission } from "../interfaces/IPermission.ts";

/** zod schema of a `permissions` resource: its attributes with `id`. */
export const permissionSchema: z.ZodType<IPermission> = z.object({
  id: z.string(),
  name: z.string().exactOptional(),
  description: z.string().exactOptional(),
  namespace: z.string().exactOptional(),
  isPeopleOnly: z.boolean().exactOptional(),
});
