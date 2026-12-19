import type { z } from "zod";
import type { listUserMfaFactorsPathSchema } from "../schemas/listUserMfaFactorsPathSchema.ts";
import type { listUserMfaFactorsQuerySchema } from "../schemas/listUserMfaFactorsQuerySchema.ts";

/**
 * What `listUserMfaFactorsHandler` reads from the request.
 */
export interface IListUserMfaFactorsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listUserMfaFactorsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listUserMfaFactorsQuerySchema>;
}
