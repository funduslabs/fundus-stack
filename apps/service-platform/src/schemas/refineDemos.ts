import type { z } from "zod";
import { isWithinDomain } from "../services/isWithinDomain.ts";

/**
 * The rules of `platform.demos`: its products are installed, and its service
 * is no other service of the installation and has what its operations need,
 * the internal address they answer at, the operator address that issues its
 * JWT and a domain for the demos it creates. The domain of the demos is not
 * the domain of the other tenants and does not cover it.
 *
 * @param config - The keys of the `platform` section the rules read.
 * @param context - Where the issues are added.
 */
export function refineDemos(
  config: {
    readonly demos: {
      readonly baseDomain?: string | undefined;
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
  refineDemoDomain(config, context);
  refineDemoService(config, context);
}

/** The rule of `platform.demos.baseDomain`: the tenants below `platform.baseDomain` are not below it too. */
function refineDemoDomain(config: Parameters<typeof refineDemos>[0], context: z.RefinementCtx): void {
  const { baseDomain, demos } = config;
  if (baseDomain === undefined || demos.baseDomain === undefined) return;
  if (!isWithinDomain(baseDomain, demos.baseDomain)) return;
  context.addIssue({
    code: "custom",
    path: ["demos", "baseDomain"],
    message:
      "platform.demos.baseDomain may not be platform.baseDomain or a domain above it: demos have a domain of their own.",
  });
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
  for (const key of ["internalAddress", "operatorAddress"] as const) {
    if (config[key] !== undefined) continue;
    context.addIssue({
      code: "custom",
      path: ["demos", "service"],
      message: `platform.demos.service needs platform.${key}.`,
    });
  }
  if (config.demos.baseDomain === undefined && config.baseDomain === undefined) {
    context.addIssue({
      code: "custom",
      path: ["demos", "service"],
      message: "platform.demos.service needs platform.demos.baseDomain or platform.baseDomain.",
    });
  }
}
