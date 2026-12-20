import type { z } from "zod";

/**
 * The rule of `platform.operatorServices`: no service has the slug of a
 * product, which is a receiver of the calls of tenants.
 *
 * @param config - The products and the operator services.
 * @param context - Where the issue is added.
 */
export function refineOperatorServices(
  config: {
    readonly products: readonly { readonly slug: string }[];
    readonly operatorServices: readonly { readonly slug: string }[];
  },
  context: z.RefinementCtx,
): void {
  const products = new Set(config.products.map((product) => product.slug));
  for (const [index, service] of config.operatorServices.entries()) {
    if (products.has(service.slug)) {
      context.addIssue({
        code: "custom",
        path: ["operatorServices", index, "slug"],
        message: `platform.operatorServices: ${service.slug} is the slug of a product.`,
      });
    }
  }
}
