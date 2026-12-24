import type { z } from "zod";
import type { getDemoModeQuerySchema } from "../schemas/getDemoModeQuerySchema.ts";

/**
 * What `getDemoModeHandler` reads from the request.
 */
export interface IGetDemoModeRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof getDemoModeQuerySchema>;
}
