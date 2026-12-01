import type { z } from "zod";
import type { listLicensesQuerySchema } from "../schemas/listLicensesQuerySchema.ts";

/**
 * What `listLicensesHandler` reads from the request.
 */
export interface ListLicensesRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listLicensesQuerySchema>;
}
