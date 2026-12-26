import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";
import { productOf } from "./productOf.ts";
import { readProductsPage } from "./readProductsPage.ts";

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
 * @returns The products, or the error of the first page that could not be read.
 */
export async function readOrganizationProducts(
  fetch: PlatformFetch,
  signal?: AbortSignal,
): Promise<IResult<IOrganizationProduct[], unknown>> {
  const products: IOrganizationProduct[] = [];
  const read = new Set<string>();
  let next: string | null | undefined = FIRST_PAGE;
  // A link already read would loop forever; the platform never repeats one.
  while (typeof next === "string" && !read.has(next)) {
    read.add(next);
    const page = await readProductsPage(fetch, next, signal);
    if (!page.isOk) return page;
    products.push(...page.value.data.map(productOf));
    next = page.value.links?.next;
  }
  return ok(products);
}
