import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `TenantProductsAttributes`.
 */
export const tenantProductsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  name: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  description: z.string().optional(),
  /**
   * Whether the installation can serve the product now.
   *
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["available", "incompatible", "unreachable"]).optional(),
  /**
   * Whether the product is enabled for the tenant. Changed by `PATCH`.
   */
  enabled: z.boolean().optional(),
  /**
   * When the product was enabled for the tenant; `null` while it is not enabled.
   *
   * Read-only: set by the server, ignored in requests.
   */
  enabledAt: timestampSchema.nullable().optional(),
  /**
   * How many active users of the tenant hold the permission `<slug>.use`, as a number and never with names; `null` while the product is not enabled. It counts who may use the product, not who did.
   *
   * Read-only: set by the server, ignored in requests.
   */
  activeUsers: z.number().int().min(0).nullable().optional(),
  /**
   * The data of a disabled product: `kept`, or `being_deleted` once an operator started the final deletion (`PATCH`, 30 days after it was disabled, cannot be undone). Absent while the product is enabled and when nothing of it waits to be deleted.
   */
  dataStatus: z.enum(["kept", "being_deleted"]).optional(),
  /**
   * When the product was disabled; absent like `dataStatus`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  disabledAt: timestampSchema.optional(),
  /**
   * The earliest time the final deletion of the data can start; absent like `dataStatus`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  finalDeletionAllowedAt: timestampSchema.optional(),
  /**
   * While `being_deleted`: the services that have not confirmed that they deleted the data. The platform deletes the permissions and relationships only once it is empty.
   *
   * Read-only: set by the server, ignored in requests.
   */
  unconfirmedServices: z.array(z.string()).optional(),
});
