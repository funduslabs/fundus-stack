import type { PlatformFetch } from "@fundusstack/module-sdk";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IAccessInput } from "../interfaces/IAccessInput.ts";
import { accessPathOf } from "./accessPathOf.ts";

/**
 * Takes roles or permissions back (`DELETE …/relationships/<kind>`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The subject, the kind and the ids.
 */
export async function unassignAccess(fetch: PlatformFetch, input: IAccessInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "DELETE",
    path: accessPathOf(input),
    body: { data: input.ids.map((id) => ({ type: input.kind, id })) },
  });
}
