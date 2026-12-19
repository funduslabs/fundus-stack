import type { z } from "zod";
import type { customerServicesUpdateDocumentSchema } from "../schemas/customerServicesUpdateDocumentSchema.ts";
import type { updateCustomerServiceHeadersSchema } from "../schemas/updateCustomerServiceHeadersSchema.ts";
import type { updateCustomerServicePathSchema } from "../schemas/updateCustomerServicePathSchema.ts";

/**
 * What `updateCustomerServiceHandler` reads from the request.
 */
export interface IUpdateCustomerServiceRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateCustomerServicePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateCustomerServiceHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof customerServicesUpdateDocumentSchema>;
}
