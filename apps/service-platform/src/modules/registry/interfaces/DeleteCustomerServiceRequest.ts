import type { z } from "zod";
import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { deleteCustomerServiceHeadersSchema } from "../schemas/deleteCustomerServiceHeadersSchema.ts";
import type { deleteCustomerServicePathSchema } from "../schemas/deleteCustomerServicePathSchema.ts";

/**
 * What `deleteCustomerServiceHandler` reads from the request.
 */
export interface DeleteCustomerServiceRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteCustomerServicePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteCustomerServiceHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
