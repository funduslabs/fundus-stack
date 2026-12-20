import type { PlatformFetch } from "@fundusstack/module-sdk";
import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";
import type { IHostLocalModule } from "../interfaces/IHostLocalModule.ts";
import type { IHostSession } from "../interfaces/IHostSession.ts";
import type { ILocalModulesDocument } from "../interfaces/ILocalModulesDocument.ts";
import { readJson } from "./readJson.ts";

/** The first page: every local module, in one page as long as there are at most 100. */
const FIRST_PAGE = "/api/platform/v1/auth/local-modules?page[size]=100";

/**
 * The local modules of the signed-in user, switched-off ones included.
 * Without `platform.develop_modules` the platform is not asked: a user who
 * may not develop modules never loads one. Errors are the `FundusError`s
 * of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param session The session the page starts with.
 * @returns The local modules.
 */
export async function readLocalModules(
  fetch: PlatformFetch,
  session: IHostSession,
): Promise<IHostLocalModule[]> {
  if (!session.permissions.includes(PLATFORM_PERMISSIONS.developModules)) return [];
  const modules: IHostLocalModule[] = [];
  let next: string | null | undefined = FIRST_PAGE;
  while (typeof next === "string" && isOwnOriginPath(next)) {
    const page: ILocalModulesDocument = await readJson<ILocalModulesDocument>(fetch, next);
    modules.push(
      ...page.data.map(({ id, attributes }) => ({
        id,
        slug: attributes.slug ?? "",
        url: attributes.url ?? "",
        isEnabled: attributes.isEnabled !== false,
      })),
    );
    next = page.links?.next;
  }
  return modules;
}
