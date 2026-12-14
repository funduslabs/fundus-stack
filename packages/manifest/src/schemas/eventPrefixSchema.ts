import { z } from "zod";

/** The event prefix of a product (ADR G-0014): snake_case, not the reserved `platform`. */
export const eventPrefixSchema: z.ZodString = z
  .string()
  .regex(/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/u, "must be snake_case.")
  .refine((prefix) => prefix !== "platform", "platform is reserved.");
