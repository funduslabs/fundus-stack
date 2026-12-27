import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ILookupModulesArgs } from "../interfaces/ILookupModulesArgs.ts";
import type { IModuleCheckLookup } from "../interfaces/IModuleCheckLookup.ts";
import { moduleCheckLookupAnswerSchema } from "../schemas/moduleCheckLookupAnswerSchema.ts";
import { lookupOfSession } from "./lookupOfSession.ts";

/**
 * Every customer module of the tenant of the caller's session, active or
 * switched off, from `service-platform` (`X-Fundus-Lookup: module-checks`,
 * see `lookupOfSession`): the platform answers it only to a user who holds
 * `platform.manage_modules`.
 *
 * @param args - The application, the request and its raw path.
 * @returns The lookup, `unauthenticated` without a valid session,
 *   `forbidden` without the permission, or `bad_gateway` when the platform fails.
 */
export async function lookupModuleChecks(
  args: ILookupModulesArgs,
): Promise<IResult<IModuleCheckLookup, IRequestError>> {
  return lookupOfSession(args, { kind: "module-checks", schema: moduleCheckLookupAnswerSchema });
}
