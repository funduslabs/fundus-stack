import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import type { IModuleService } from "../interfaces/IModuleService.ts";

/**
 * The service of a module that belongs to no product (`origin` of
 * `platform.modules`), which every tenant reaches at `/api/<slug>/…`.
 *
 * @param slug - The slug of the module.
 * @returns The service, or `undefined` when no module with a service has the slug.
 */
export function findModuleService(slug: string): IModuleService | undefined {
  const origin = usePlatformConfig().modules.find((module) => module.slug === slug)?.origin;
  return origin === undefined ? undefined : { slug, origin };
}
