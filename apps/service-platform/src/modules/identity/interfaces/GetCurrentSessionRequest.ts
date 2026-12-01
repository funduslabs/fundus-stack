import type { z } from "zod";
import type { getCurrentSessionQuerySchema } from "../schemas/getCurrentSessionQuerySchema.ts";

/**
 * What `getCurrentSessionHandler` reads from the request.
 */
export interface GetCurrentSessionRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof getCurrentSessionQuerySchema>;
}
