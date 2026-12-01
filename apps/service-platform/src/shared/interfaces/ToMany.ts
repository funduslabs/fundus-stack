import type { z } from "zod";
import type { toManySchema } from "../schemas/toManySchema.ts";

/**
 * The OpenAPI component `ToMany`, as its zod schema outputs it.
 */
export type ToMany = z.output<typeof toManySchema>;
