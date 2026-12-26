import { attempt, type IResult } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";
import type { IAuthorizedApplicationsPage } from "../interfaces/IAuthorizedApplicationsPage.ts";

/**
 * A page of the applications the user authorised.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the page.
 * @returns The page, or the `FundusError` of `fetch`.
 */
export function readAuthorizedApplicationsPage(
  fetch: PlatformFetch,
  path: string,
): Promise<IResult<IAuthorizedApplicationsPage, unknown>> {
  return attempt(async () => {
    const response = await fetch(path, { headers: { accept: JSON_API } });
    const page: IAuthorizedApplicationsPage = await response.json();
    return page;
  });
}
