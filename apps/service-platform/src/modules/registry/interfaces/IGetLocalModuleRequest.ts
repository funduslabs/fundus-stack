import type { z } from "zod";
import type { getLocalModulePathSchema } from "../schemas/getLocalModulePathSchema.ts";
import type { getLocalModuleQuerySchema } from "../schemas/getLocalModuleQuerySchema.ts";

/**
 * What `getLocalModuleHandler` reads from the request.
 */
export interface IGetLocalModuleRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getLocalModulePathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getLocalModuleQuerySchema>;
}
