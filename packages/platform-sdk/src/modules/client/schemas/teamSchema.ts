import { z } from "zod";
import type { ITeam } from "../interfaces/ITeam.ts";

/** zod schema of a `teams` resource: its attributes with `id`. */
export const teamSchema: z.ZodType<ITeam> = z.object({
  id: z.string(),
  name: z.string().exactOptional(),
  description: z.string().exactOptional(),
  externalId: z.string().nullable().exactOptional(),
  managedBy: z.string().nullable().exactOptional(),
  counts: z
    .object({
      members: z.number(),
      subteams: z.number(),
      roles: z.number().exactOptional(),
      permissions: z.number().exactOptional(),
    })
    .exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
