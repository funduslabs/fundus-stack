import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";
import type { IAuthorizedApplicationsPage } from "../interfaces/IAuthorizedApplicationsPage.ts";

/**
 * A page of the applications the user authorised; errors are the
 * `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the page.
 * @returns The page.
 */
export async function readAuthorizedApplicationsPage(
  fetch: PlatformFetch,
  path: string,
): Promise<IAuthorizedApplicationsPage> {
  const response = await fetch(path, { headers: { accept: JSON_API } });
  const page: IAuthorizedApplicationsPage = await response.json();
  return page;
}
