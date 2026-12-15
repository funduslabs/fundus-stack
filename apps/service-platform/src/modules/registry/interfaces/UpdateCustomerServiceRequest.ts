import type { z } from "zod";
import type { customerServicesUpdateDocumentSchema } from "../schemas/customerServicesUpdateDocumentSchema.ts";
import type { updateCustomerServiceHeadersSchema } from "../schemas/updateCustomerServiceHeadersSchema.ts";
import type { updateCustomerServicePathSchema } from "../schemas/updateCustomerServicePathSchema.ts";

/**
 * What `updateCustomerServiceHandler` reads from the request.
 */
export interface UpdateCustomerServiceRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateCustomerServicePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateCustomerServiceHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof customerServicesUpdateDocumentSchema>;
}
