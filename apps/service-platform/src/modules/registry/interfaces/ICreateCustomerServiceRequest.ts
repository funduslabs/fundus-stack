import type { z } from "zod";
import type { createCustomerServiceHeadersSchema } from "../schemas/createCustomerServiceHeadersSchema.ts";
import type { customerServicesCreateDocumentSchema } from "../schemas/customerServicesCreateDocumentSchema.ts";

/**
 * What `createCustomerServiceHandler` reads from the request.
 */
export interface ICreateCustomerServiceRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createCustomerServiceHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof customerServicesCreateDocumentSchema>;
}
