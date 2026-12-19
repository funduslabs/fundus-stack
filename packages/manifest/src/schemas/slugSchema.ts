import { z } from "zod";

/** A product slug: kebab-case, not the reserved `platform`. */
export const slugSchema: z.ZodString = z
  .string()
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u, "must be a kebab-case slug.")
  .refine((slug) => slug !== "platform", "platform is reserved.");
