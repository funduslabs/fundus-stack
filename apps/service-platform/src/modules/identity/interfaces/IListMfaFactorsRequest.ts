import type { z } from "zod";
import type { listMfaFactorsQuerySchema } from "../schemas/listMfaFactorsQuerySchema.ts";

/**
 * What `listMfaFactorsHandler` reads from the request.
 */
export interface IListMfaFactorsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listMfaFactorsQuerySchema>;
}
