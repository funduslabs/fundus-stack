import { z } from "zod";
import type { IRole } from "../interfaces/IRole.ts";

/** zod schema of a `roles` resource: its attributes with `id`. */
export const roleSchema: z.ZodType<IRole> = z.object({
  id: z.string(),
  name: z.string().exactOptional(),
  description: z.string().exactOptional(),
  builtIn: z.enum(["owner", "admin", "member"]).nullable().exactOptional(),
  assigneeCounts: z
    .object({ users: z.number(), teams: z.number(), serviceAccounts: z.number() })
    .exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
