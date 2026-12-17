import type { PlatformFetch } from "@fundusstack/module-sdk";
import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IModulesDocument } from "../interfaces/IModulesDocument.ts";
import { readJson } from "./readJson.ts";

/** The first page: every module, in one page as long as there are at most 100. */
const FIRST_PAGE = "/api/platform/v1/organization/modules?page[size]=100";

/**
 * The modules of the tenant in the fixed order of the platform: first those
 * of the installation that are enabled for the tenant, then the customer
 * modules in the order of their registration. The list names no address:
 * the host loads every module from the module proxy of the tenant's origin.
 * Errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @returns The modules.
 */
export async function readModules(fetch: PlatformFetch): Promise<IHostModule[]> {
  const modules: IHostModule[] = [];
  let next: string | null | undefined = FIRST_PAGE;
  while (typeof next === "string" && isOwnOriginPath(next)) {
    const page: IModulesDocument = await readJson<IModulesDocument>(fetch, next);
    modules.push(
      ...page.data.map(({ id, attributes }) => ({
        slug: id,
        name: attributes.name ?? id,
        position: attributes.position ?? modules.length,
      })),
    );
    next = page.links?.next;
  }
  return modules;
}
