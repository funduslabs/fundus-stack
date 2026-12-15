import type { z } from "zod";
import type { customerServicesCreateDocumentSchema } from "../schemas/customerServicesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /organization/customer-services`.
 */
export type CreateCustomerServiceInput = z.output<
  typeof customerServicesCreateDocumentSchema
>["data"]["attributes"];
