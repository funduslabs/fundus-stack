import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IAccessInput } from "../interfaces/IAccessInput.ts";
import { assignAccess } from "./assignAccess.ts";
import { readDirectAccessIds } from "./readDirectAccessIds.ts";

/**
 * Gives a subject the roles or permissions it does not hold directly yet.
 * Given meanwhile (another admin, another tab), giving it again would
 * replace its reach, so those are left out.
 *
 * @param fetch The platform API with the session of the page.
 * @param input The subject and what to give it.
 * @returns How many were given.
 */
export async function assignMissingAccess(fetch: PlatformFetch, input: IAccessInput): Promise<number> {
  const held = await readDirectAccessIds(fetch, input);
  const ids = input.ids.filter((id) => !held.has(id));
  if (ids.length > 0) await assignAccess(fetch, { ...input, ids });
  return ids.length;
}
