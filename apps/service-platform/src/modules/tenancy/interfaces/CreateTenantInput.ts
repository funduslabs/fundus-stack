import type { tenantsCreateDocumentSchema } from "../../../generated/schemas/tenantsCreateDocumentSchema.ts";
import type { z } from "zod";

/**
 * The attributes of `POST /tenants`.
 */
export type CreateTenantInput = z.output<typeof tenantsCreateDocumentSchema>["data"]["attributes"];
