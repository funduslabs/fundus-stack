import type { z } from "zod";
import type { createCustomerModuleHeadersSchema } from "../schemas/createCustomerModuleHeadersSchema.ts";
import type { customerModulesCreateDocumentSchema } from "../schemas/customerModulesCreateDocumentSchema.ts";

/**
 * What `createCustomerModuleHandler` reads from the request.
 */
export interface ICreateCustomerModuleRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createCustomerModuleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof customerModulesCreateDocumentSchema>;
}
