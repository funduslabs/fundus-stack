import { z } from "zod";
import type { IApplication } from "../interfaces/IApplication.ts";

/** zod schema of an `applications` resource: its attributes with `id`. */
export const applicationSchema: z.ZodType<IApplication> = z.object({
  id: z.string(),
  clientName: z.string().exactOptional(),
  clientUri: z.string().nullable().exactOptional(),
  logoUri: z.string().nullable().exactOptional(),
  redirectUris: z.array(z.string()).exactOptional(),
  softwareId: z.string().nullable().exactOptional(),
  status: z.enum(["active", "blocked"]).exactOptional(),
  registeredAt: z.string().exactOptional(),
  lastUsedAt: z.string().nullable().exactOptional(),
});
