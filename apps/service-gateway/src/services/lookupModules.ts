import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ILookupModulesArgs } from "../interfaces/ILookupModulesArgs.ts";
import type { IModuleLookup } from "../interfaces/IModuleLookup.ts";
import { moduleLookupAnswerSchema } from "../schemas/moduleLookupAnswerSchema.ts";
import { lookupOfSession } from "./lookupOfSession.ts";

/**
 * The modules of the tenant of the caller's session and the caller's active
 * local modules, from `service-platform` (`X-Fundus-Lookup: modules`, see
 * `lookupOfSession`).
 *
 * @param args - The application, the request and its raw path.
 * @returns The lookup, `unauthenticated` without a valid session, or
 *   `bad_gateway` when the platform fails.
 */
export async function lookupModules(
  args: ILookupModulesArgs,
): Promise<IResult<IModuleLookup, IRequestError>> {
  return lookupOfSession(args, { kind: "modules", schema: moduleLookupAnswerSchema });
}
