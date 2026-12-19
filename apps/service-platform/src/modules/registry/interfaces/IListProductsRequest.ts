import type { z } from "zod";
import type { listProductsQuerySchema } from "../schemas/listProductsQuerySchema.ts";

/**
 * What `listProductsHandler` reads from the request.
 */
export interface IListProductsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listProductsQuerySchema>;
}
