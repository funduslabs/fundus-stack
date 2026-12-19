import type { z } from "zod";
import type { getUserMfaFactorPathSchema } from "../schemas/getUserMfaFactorPathSchema.ts";
import type { getUserMfaFactorQuerySchema } from "../schemas/getUserMfaFactorQuerySchema.ts";

/**
 * What `getUserMfaFactorHandler` reads from the request.
 */
export interface IGetUserMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getUserMfaFactorPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getUserMfaFactorQuerySchema>;
}
