import type { z } from "zod";
import type { authorizeQuerySchema } from "../schemas/authorizeQuerySchema.ts";

/**
 * The validated query parameters of `authorize`.
 */
export type AuthorizeQuery = z.output<typeof authorizeQuerySchema>;
