import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";
import type { IProductsPage } from "../interfaces/IProductsPage.ts";
import { productOf } from "./productOf.ts";

/** Every product of the installation the user may see, in pages of 100. */
const FIRST_PAGE = "/api/platform/v1/organization/products?page[size]=100";

/**
 * Every product of the installation the user may see and whether it is
 * enabled for the organization (`GET /organization/products`): one request
 * per 100 products. The owner and the admins see all products, everybody
 * else only the products they may use.
 *
 * @param fetch The platform API with the session of the page.
 * @param signal Aborts the read.
 * @returns The products.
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
    const page: IProductsPage = await response.json();
    products.push(...page.data.map(productOf));
    next = page.links?.next;
  }
  return products;
}
