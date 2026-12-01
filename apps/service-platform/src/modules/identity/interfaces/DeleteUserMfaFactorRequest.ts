import type { z } from "zod";
import type { deleteUserMfaFactorPathSchema } from "../schemas/deleteUserMfaFactorPathSchema.ts";

/**
 * What `deleteUserMfaFactorHandler` reads from the request.
 */
export interface DeleteUserMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteUserMfaFactorPathSchema>;
}
