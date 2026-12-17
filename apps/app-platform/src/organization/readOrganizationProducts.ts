import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { components } from "@fundusstack/platform-sdk";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";

type ProductsListDocument = components["schemas"]["ProductsListDocument"];

/** Every product of the installation the user may see, in pages of 100. */
const FIRST_PAGE = "/api/platform/v1/organization/products?page[size]=100";

/**
 * Every product of the installation the user may see and whether it is
 * enabled for the organization (`GET /organization/products`): one request
 * per 100 products. The owner and the admins see all products, everybody
 * else only the products they may use.
 */
export async function readOrganizationProducts(
  fetch: PlatformFetch,
  signal?: AbortSignal,
): Promise<IOrganizationProduct[]> {
  const products: IOrganizationProduct[] = [];
  const read = new Set<string>();
  let next: string | null | undefined = FIRST_PAGE;
  // A link already read would loop forever; the platform never repeats one.
  while (typeof next === "string" && !read.has(next)) {
    read.add(next);
    const response = await fetch(next, {
      headers: { accept: "application/vnd.api+json" },
      ...(signal === undefined ? {} : { signal }),
    });
    const page = (await response.json()) as ProductsListDocument;
    for (const { id, attributes } of page.data) {
      products.push({
        slug: id,
        name: attributes.localizedName ?? { en: attributes.name ?? id },
        description: attributes.description ?? "",
        status: attributes.status ?? "available",
        isEnabled: attributes.enabled ?? false,
        ...(attributes.statusReason === undefined ? {} : { statusReason: attributes.statusReason }),
      });
    }
    next = page.links?.next;
  }
  return products;
}
