import { attempt } from "@fundusstack/platform-sdk/core";
import { hasSessionCookie } from "../../../exchange/sessionCookies.ts";
import type { ILookupModulesArgs } from "../../../interfaces/ILookupModulesArgs.ts";
import { lookupModules } from "../../../services/lookupModules.ts";

/**
 * The origins of the active local modules of the user who opens the page
 * (note "Module federation", Local modules for development), from the module
 * lookup of `service-platform`, which names them only while the user holds
 * `platform.develop_modules`. A request without a session, or whose session
 * authenticates nobody, has none: the page is public, and a failed lookup
 * only leaves the local modules out.
 *
 * @param args - The application, the request and its raw path.
 * @returns The origins, each once.
 */
export async function localOriginsOf(args: ILookupModulesArgs): Promise<readonly string[]> {
  if (!hasSessionCookie(args.fields.request.headers.get("cookie"))) return [];
  // A refused exchange, such as a rate limit, also only leaves them out.
  const lookup = await attempt(() => lookupModules(args));
  if (!lookup.isOk || !lookup.value.isOk) return [];
  return [...new Set(lookup.value.value.localModules.map((module) => new URL(module.url).origin))];
}
