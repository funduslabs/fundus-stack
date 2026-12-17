import type { z } from "zod";
import type { toOneSchema } from "../schemas/toOneSchema.ts";

/**
 * The OpenAPI component `ToOne`, as its zod schema outputs it.
 */
export type ToOne = z.output<typeof toOneSchema>;
