import type { z } from "zod";
import type { customerServicesCreateDocumentSchema } from "../schemas/customerServicesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /organization/customer-services` and the service
 * account that delivers the events of the service.
 */
export type ICreateCustomerServiceInput = z.infer<
  typeof customerServicesCreateDocumentSchema
>["data"]["attributes"] & { readonly serviceAccountId?: string };
