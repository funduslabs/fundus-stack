import type { z } from "zod";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { deleteCustomerServiceHeadersSchema } from "../schemas/deleteCustomerServiceHeadersSchema.ts";
import type { deleteCustomerServicePathSchema } from "../schemas/deleteCustomerServicePathSchema.ts";

/**
 * What `deleteCustomerServiceHandler` reads from the request.
 */
export interface IDeleteCustomerServiceRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteCustomerServicePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteCustomerServiceHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
