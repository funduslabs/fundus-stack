import type { AnyRoute } from "@tanstack/react-router";
import {
  createModuleRoute,
  createPlatform,
  isModuleRoutes,
  type PlatformEventStream,
  type PlatformToast,
} from "@funduslabs/module-sdk";
import type { HostProduct, HostSession, LoadedProduct, UnavailableProduct } from "./interfaces.ts";

/** The parts of the Module Federation runtime the host uses; tests pass a fake. */
export interface FederationRuntime {
  registerRemotes(remotes: { name: string; entry: string }[]): void;
  loadRemote<T>(id: string): Promise<T | null | undefined>;
}

export interface LoadProductsInput {
  readonly session: HostSession;
  readonly products: readonly HostProduct[];
  readonly federation: FederationRuntime;
  readonly events: PlatformEventStream;
  readonly toast: (toast: PlatformToast) => void;
  /** The host's layout route the product routes go below. */
  readonly parentRoute: AnyRoute;
}

/**
 * Loads the products the user may use (ADR G-0011 §4.4, ADR G-0016 §4):
 * registers the remote of every `available` product the platform hands a
 * module for, loads each `./routes`, builds its platform object and its
 * `/<slug>` route below `parentRoute`.
 * Products whose platform version does not fit (`incompatible`), that
 * cannot be reached, or whose remote fails to load, is not a `defineRoutes`
 * result of the shared SDK or defines routes outside `/<slug>` are unavailable; one product
 * never stops the others. Nothing is loaded for a product without a module.
 */
export async function loadProducts(
  input: LoadProductsInput,
): Promise<{ loaded: LoadedProduct[]; unavailable: UnavailableProduct[] }> {
  const { session, federation } = input;
  const loadable = input.products.filter(
    (product): product is HostProduct & { module: NonNullable<HostProduct["module"]> } =>
      product.status === "available" && product.module !== null,
  );
  const unavailable: UnavailableProduct[] = input.products
    .filter((product) => !loadable.includes(product as (typeof loadable)[number]))
    .map((product) => ({ product, reason: `the product is ${product.status}` }));
  if (loadable.length > 0) {
    federation.registerRemotes(
      loadable.map((product) => ({ name: product.module.remoteName, entry: product.module.entry })),
    );
  }
  const results = await Promise.allSettled(
    loadable.map(async (product): Promise<LoadedProduct> => {
      const remote = await federation.loadRemote<{ default?: unknown }>(
        `${product.module.remoteName}/routes`,
      );
      const routes = remote?.default;
      if (!isModuleRoutes(routes)) {
        throw new Error(`${product.module.remoteName}/routes is not a defineRoutes result of the shared SDK`);
      }
      const platform = await createPlatform({
        principal: session.principal,
        tenant: session.tenant,
        product: { slug: product.slug, version: product.version },
        permissions: session.permissions,
        language: session.language,
        translations: routes.translations,
        events: input.events,
        toast: input.toast,
      });
      const route = createModuleRoute({ parentRoute: input.parentRoute, routes, platform });
      return { product, platform, route };
    }),
  );
  const loaded: LoadedProduct[] = [];
  results.forEach((result, index) => {
    const product = loadable[index];
    if (product === undefined) return;
    if (result.status === "fulfilled") loaded.push(result.value);
    else unavailable.push({ product, reason: String(result.reason) });
  });
  return { loaded, unavailable };
}
