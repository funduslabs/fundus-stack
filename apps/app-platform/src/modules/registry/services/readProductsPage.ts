import { attempt, type IResult } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";
import type { IProductsPage } from "../interfaces/IProductsPage.ts";

/**
 * A page of `GET /organization/products`.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the page.
 * @param signal Aborts the read.
 * @returns The page, or the `FundusError` of `fetch`.
 */
export function readProductsPage(
  fetch: PlatformFetch,
  path: string,
  signal?: AbortSignal,
): Promise<IResult<IProductsPage, unknown>> {
  return attempt(async () => {
    const response = await fetch(path, {
      headers: { accept: JSON_API },
      ...(signal === undefined ? {} : { signal }),
    });
    const page: IProductsPage = await response.json();
    return page;
  });
}
