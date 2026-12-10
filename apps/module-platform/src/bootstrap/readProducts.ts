import type { PlatformFetch } from "@funduslabs/module-sdk";
import type { HostProduct } from "./interfaces.ts";
import { readJson } from "./readSession.ts";

/** The parts of a `products` resource the host reads. */
interface ProductResource {
  readonly id: string;
  readonly attributes: {
    readonly name: string;
    readonly version: string;
    readonly status: HostProduct["status"];
    readonly localizedName?: HostProduct["name"];
    readonly module?: HostProduct["module"];
    readonly navigation?: HostProduct["navigation"];
    readonly commands?: HostProduct["commands"];
    readonly slotFills?: HostProduct["slotFills"];
  };
}

/** A page of `GET /organization/products`. */
interface ProductsDocument {
  readonly data: readonly ProductResource[];
  readonly links?: { readonly next?: string | null };
}

/** The first page: every product the user may use, in one page as long as there are at most 100. */
const FIRST_PAGE = "/api/platform/v1/organization/products?filter[usable]=true&page[size]=100";

/**
 * The products whose license gives the tenant access and whose
 * `<namespace>.use` the user holds (ADR G-0012 §6.6, §12.5), with what the
 * platform lets the host load of each: the remote, the navigation, commands
 * and slot fills the user may see (ADR G-0016 §6.3.5). The host never sees a
 * product origin or manifest URL.
 */
export async function readProducts(fetch: PlatformFetch): Promise<HostProduct[]> {
  const products: HostProduct[] = [];
  let next: string | null | undefined = FIRST_PAGE;
  while (typeof next === "string") {
    const page: ProductsDocument = await readJson<ProductsDocument>(fetch, next);
    products.push(...page.data.map(toHostProduct));
    next = page.links?.next;
  }
  return products;
}

/** A `products` resource as the host uses it. */
function toHostProduct({ id, attributes }: ProductResource): HostProduct {
  return {
    slug: id,
    version: attributes.version,
    name: attributes.localizedName ?? { en: attributes.name, de: attributes.name },
    status: attributes.status,
    module: attributes.module ?? null,
    navigation: attributes.navigation ?? [],
    commands: attributes.commands ?? [],
    slotFills: attributes.slotFills ?? [],
  };
}
