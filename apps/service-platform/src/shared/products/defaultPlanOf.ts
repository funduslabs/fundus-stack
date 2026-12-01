import type { ProductConfig } from "./interfaces/ProductConfig.ts";
import type { ProductPlan } from "./interfaces/ProductPlan.ts";

/**
 * The plan of an acquisition that names none: `defaultPlan`, else the first plan.
 */
export function defaultPlanOf(product: ProductConfig): ProductPlan {
  const plan = product.plans.find((candidate) => candidate.id === product.defaultPlan) ?? product.plans[0];
  if (plan === undefined) throw new Error(`The product ${product.slug} has no plans.`);
  return plan;
}
