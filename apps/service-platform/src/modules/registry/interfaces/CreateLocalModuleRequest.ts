import type { z } from "zod";
import type { createLocalModuleHeadersSchema } from "../schemas/createLocalModuleHeadersSchema.ts";
import type { localModulesCreateDocumentSchema } from "../schemas/localModulesCreateDocumentSchema.ts";

/**
 * What `createLocalModuleHandler` reads from the request.
 */
export interface CreateLocalModuleRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createLocalModuleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof localModulesCreateDocumentSchema>;
}
