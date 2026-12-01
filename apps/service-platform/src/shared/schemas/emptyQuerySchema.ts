import { z } from "zod";

/**
 * The query of an operation that documents no query parameters: every
 * parameter is undeclared, so `readValidatedQuery` answers `400`.
 */
export const emptyQuerySchema = z.object({});
