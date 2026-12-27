import type { z } from "zod";

/**
 * The rule of `platform.modules`: no module has the slug of a product, whose
 * module `platform.products[].module` names.
 *
 * @param config - The products and the modules without a product.
 * @param context - Where the issue is added.
 */
export function refineModules(
  config: {
    readonly products: readonly { readonly slug: string }[];
    readonly modules: readonly { readonly slug: string }[];
  },
  context: z.RefinementCtx,
): void {
  const products = new Set(config.products.map((product) => product.slug));
  for (const [index, module] of config.modules.entries()) {
    if (products.has(module.slug)) {
      context.addIssue({
        code: "custom",
        path: ["modules", index, "slug"],
        message: `platform.modules: ${module.slug} is the slug of a product.`,
      });
    }
  }
}
