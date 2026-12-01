import { z } from "zod";

/**
 * A plan from fundus.config.yaml. Configuration data only: no prices.
 *
 * The OpenAPI component `ProductPlan`.
 */
export const productPlanSchema = z.object({
  /**
   * @example "team"
   */
  id: z.string(),
  name: z.string(),
  /**
   * Days of the first trial; null: no trial.
   */
  trialDays: z.int().min(1).nullable().optional(),
  /**
   * Plan limits, reported and not enforced by the platform. `seats` counts distinct users who hold the product's `<namespace>.use`; other keys are product-specific.
   */
  limits: z
    .object({
      /**
       * Null: no seat limit.
       */
      seats: z.int().min(0).nullable().optional(),
    })
    .catchall(z.union([z.int(), z.string(), z.boolean()]).nullable())
    .optional(),
});
