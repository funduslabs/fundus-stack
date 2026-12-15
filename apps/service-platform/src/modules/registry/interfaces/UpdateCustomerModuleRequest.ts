import type { z } from "zod";
import type { customerModulesUpdateDocumentSchema } from "../schemas/customerModulesUpdateDocumentSchema.ts";
import type { updateCustomerModuleHeadersSchema } from "../schemas/updateCustomerModuleHeadersSchema.ts";
import type { updateCustomerModulePathSchema } from "../schemas/updateCustomerModulePathSchema.ts";

/**
 * What `updateCustomerModuleHandler` reads from the request.
 */
export interface UpdateCustomerModuleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateCustomerModulePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateCustomerModuleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof customerModulesUpdateDocumentSchema>;
}
