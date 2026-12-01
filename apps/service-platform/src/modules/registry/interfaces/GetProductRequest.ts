import type { z } from "zod";
import type { getProductPathSchema } from "../schemas/getProductPathSchema.ts";
import type { getProductQuerySchema } from "../schemas/getProductQuerySchema.ts";

/**
 * What `getProductHandler` reads from the request.
 */
export interface GetProductRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getProductPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getProductQuerySchema>;
}
