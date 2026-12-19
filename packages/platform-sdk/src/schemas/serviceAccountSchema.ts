import { z } from "zod";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";

/**
 * zod schema of a `service-accounts` resource: its attributes with `id`;
 * `ownerId` comes from its relationships.
 */
export const serviceAccountSchema: z.ZodType<Omit<IServiceAccount, "ownerId">> = z.object({
  id: z.string(),
  name: z.string().exactOptional(),
  description: z.string().exactOptional(),
  status: z.enum(["active", "suspended"]).exactOptional(),
  expiresAt: z.string().nullable().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
