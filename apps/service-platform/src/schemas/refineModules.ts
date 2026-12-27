import type { z } from "zod";

/**
 * The rules of `platform.modules`: no module has the slug of a product, whose
 * module `platform.products[].module` names, and no module with a service of
 * its own (`origin`) has the slug of another service of the installation,
 * because the slug is the `aud` of the JWT the service accepts.
 *
 * @param config - The modules without a product and the services of the installation.
 * @param context - Where the issue is added.
 */
export function refineModules(
  config: {
    readonly products: readonly { readonly slug: string }[];
    readonly modules: readonly { readonly slug: string; readonly origin?: string | undefined }[];
    readonly operatorServices: readonly { readonly slug: string }[];
    readonly serviceAddresses: readonly { readonly slug: string }[];
    readonly demos: { readonly service?: { readonly slug: string } | undefined };
  },
  context: z.RefinementCtx,
): void {
  const products = new Set(config.products.map((product) => product.slug));
  const demoService = config.demos.service === undefined ? [] : [config.demos.service];
  const services = new Set(
    [...config.operatorServices, ...config.serviceAddresses, ...demoService].map(({ slug }) => slug),
  );
  for (const [index, { slug, origin }] of config.modules.entries()) {
    const path = ["modules", index, "slug"];
    if (products.has(slug)) {
      const message = `platform.modules: ${slug} is the slug of a product.`;
      context.addIssue({ code: "custom", path, message });
    }
    if (origin !== undefined && services.has(slug)) {
      const message = `platform.modules: ${slug} has a service, and its slug is the one of another service of the installation.`;
      context.addIssue({ code: "custom", path, message });
    }
  }
}
