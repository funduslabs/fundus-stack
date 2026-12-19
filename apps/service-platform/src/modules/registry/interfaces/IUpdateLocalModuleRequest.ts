import type { z } from "zod";
import type { localModulesUpdateDocumentSchema } from "../schemas/localModulesUpdateDocumentSchema.ts";
import type { updateLocalModuleHeadersSchema } from "../schemas/updateLocalModuleHeadersSchema.ts";
import type { updateLocalModulePathSchema } from "../schemas/updateLocalModulePathSchema.ts";

/**
 * What `updateLocalModuleHandler` reads from the request.
 */
export interface IUpdateLocalModuleRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateLocalModulePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateLocalModuleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof localModulesUpdateDocumentSchema>;
}
