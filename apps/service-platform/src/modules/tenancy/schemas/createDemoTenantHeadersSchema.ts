import { z } from "zod";

/**
 * Header parameters of `createDemoTenant` (POST /demo-tenants).
 */
export const createDemoTenantHeadersSchema = z.object({
  /**
   * Required, so that repeating the request never creates a second demo.
   */
  "idempotency-key": z.string().min(1).max(255),
});
