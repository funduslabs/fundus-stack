import type { z } from "zod";

/**
 * The rules of `platform.demos`: its products are installed, and its service
 * is no other service of the installation and has what its operations need,
 * the internal address they answer at, the operator address that issues its
 * JWT and the domain of the demos it creates.
 *
 * @param config - The keys of the `platform` section the rules read.
 * @param context - Where the issues are added.
 */
export function refineDemos(
  config: {
    readonly demos: {
      readonly products: readonly string[];
      readonly service?: { readonly slug: string } | undefined;
    };
    readonly products: readonly { readonly slug: string }[];
    readonly operatorServices: readonly { readonly slug: string }[];
    readonly internalAddress?: string | undefined;
    readonly operatorAddress?: string | undefined;
    readonly baseDomain?: string | undefined;
  },
  context: z.RefinementCtx,
): void {
  const { products } = config.demos;
  const installed = new Set(config.products.map((product) => product.slug));
  for (const [index, product] of products.entries()) {
    if (installed.has(product)) continue;
    context.addIssue({
      code: "custom",
      path: ["demos", "products", index],
      message: `platform.demos.products: ${product} is not in platform.products.`,
    });
  }
  refineDemoService(config, context);
}

/** The rules of `platform.demos.service`: a slug of its own, and the addresses and the domain it needs. */
function refineDemoService(config: Parameters<typeof refineDemos>[0], context: z.RefinementCtx): void {
  const { service } = config.demos;
  if (service === undefined) return;
  if ([...config.products, ...config.operatorServices].some(({ slug }) => slug === service.slug)) {
    context.addIssue({
      code: "custom",
      path: ["demos", "service", "slug"],
      message: `platform.demos.service: ${service.slug} is the slug of another service of the installation.`,
    });
  }
  for (const key of ["internalAddress", "operatorAddress", "baseDomain"] as const) {
    if (config[key] !== undefined) continue;
    context.addIssue({
      code: "custom",
      path: ["demos", "service"],
      message: `platform.demos.service needs platform.${key}.`,
    });
  }
}
