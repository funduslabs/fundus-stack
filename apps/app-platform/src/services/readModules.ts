import type { PlatformFetch } from "@fundusstack/module-sdk";
import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import type { HostModule } from "../interfaces/hostState.ts";
import { readJson } from "./readSession.ts";

/** A page of `GET /organization/modules`. */
interface ModulesDocument {
  readonly data: readonly {
    readonly id: string;
    readonly attributes: { readonly name?: string; readonly position?: number };
  }[];
  readonly links?: { readonly next?: string | null };
}

/** The first page: every module, in one page as long as there are at most 100. */
const FIRST_PAGE = "/api/platform/v1/organization/modules?page[size]=100";

/**
 * The modules of the tenant in the fixed order of the platform: first those
 * of the installation that are enabled for the tenant, then the customer
 * modules in the order of their registration. The list names no address:
 * the host loads every module from the module proxy of the tenant's origin.
 * Throws the `FundusError` of `fetch`.
 */
export async function readModules(fetch: PlatformFetch): Promise<HostModule[]> {
  const modules: HostModule[] = [];
  let next: string | null | undefined = FIRST_PAGE;
  while (typeof next === "string" && isOwnOriginPath(next)) {
    const page: ModulesDocument = await readJson<ModulesDocument>(fetch, next);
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
