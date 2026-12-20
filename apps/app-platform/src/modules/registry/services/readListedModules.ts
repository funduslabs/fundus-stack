import type { PlatformFetch } from "@fundusstack/module-sdk";
import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import { readJson } from "../../../services/readJson.ts";
import type { IListedModule } from "../interfaces/IListedModule.ts";
import type { IListedModulesDocument } from "../interfaces/IListedModulesDocument.ts";

/** The first page: every module, in one page as long as there are at most 100. */
const FIRST_PAGE = "/api/platform/v1/organization/modules?page[size]=100";

/**
 * The modules of the tenant in registration order (`GET /organization/modules`),
 * with where each comes from: first the modules of the installation, then
 * the active customer modules. Errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @returns The modules.
 */
export async function readListedModules(fetch: PlatformFetch): Promise<IListedModule[]> {
  const modules: IListedModule[] = [];
  const read = new Set<string>();
  let next: string | null | undefined = FIRST_PAGE;
  // A link already read would loop forever; the platform never repeats one.
  while (typeof next === "string" && isOwnOriginPath(next) && !read.has(next)) {
    read.add(next);
    const page: IListedModulesDocument = await readJson<IListedModulesDocument>(fetch, next);
    modules.push(
      ...page.data.map(({ id, attributes }) => ({
        slug: id,
        name: attributes.name ?? id,
        source: attributes.source ?? (id.startsWith("x-") ? "tenant" : "installation"),
      })),
    );
    next = page.links?.next;
  }
  return modules;
}
