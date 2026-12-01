import type { tenantsCreateDocumentSchema } from "../schemas/tenantsCreateDocumentSchema.ts";
import type { z } from "zod";

/**
 * The attributes of `POST /tenants`.
 */
export type CreateTenantInput = z.output<typeof tenantsCreateDocumentSchema>["data"]["attributes"];
