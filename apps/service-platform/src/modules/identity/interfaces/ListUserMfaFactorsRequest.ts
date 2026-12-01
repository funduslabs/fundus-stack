import type { z } from "zod";
import type { listUserMfaFactorsPathSchema } from "../schemas/listUserMfaFactorsPathSchema.ts";
import type { listUserMfaFactorsQuerySchema } from "../schemas/listUserMfaFactorsQuerySchema.ts";

/**
 * What `listUserMfaFactorsHandler` reads from the request.
 */
export interface ListUserMfaFactorsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserMfaFactorsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listUserMfaFactorsQuerySchema>;
}
