import { z } from "zod";
import type { IUser } from "../interfaces/IUser.ts";

/** zod schema of a `users` resource: its attributes with `id`. */
export const userSchema: z.ZodType<IUser> = z.object({
  id: z.string(),
  email: z.string().exactOptional(),
  displayName: z.string().exactOptional(),
  locale: z.enum(["en", "de"]).exactOptional(),
  theme: z.enum(["system", "light", "dark"]).exactOptional(),
  status: z.enum(["active", "deactivated"]).exactOptional(),
  isBreakGlass: z.boolean().exactOptional(),
  externalId: z.string().nullable().exactOptional(),
  managedBy: z.string().nullable().exactOptional(),
  isMfaEnabled: z.boolean().exactOptional(),
  lastSignInAt: z.string().nullable().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
