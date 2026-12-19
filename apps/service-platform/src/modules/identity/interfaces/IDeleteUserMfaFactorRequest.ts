import type { z } from "zod";
import type { deleteUserMfaFactorHeadersSchema } from "../schemas/deleteUserMfaFactorHeadersSchema.ts";
import type { deleteUserMfaFactorPathSchema } from "../schemas/deleteUserMfaFactorPathSchema.ts";

/**
 * What `deleteUserMfaFactorHandler` reads from the request.
 */
export interface IDeleteUserMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserMfaFactorPathSchema>;
  /** The validated headers. */
  readonly headers: z.infer<typeof deleteUserMfaFactorHeadersSchema>;
}
