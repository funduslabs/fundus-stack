import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { assignAccess } from "./assignAccess.ts";
import { readDirectAccessIds } from "./readDirectAccessIds.ts";
import type { IAssignToArgs } from "../interfaces/IAssignToArgs.ts";

/**
 * Gives a role or permission to principals, one request each. Giving it
 * again would replace the reach (`shouldIncludeSubteams`) of an existing team
 * assignment, and the list of assignees may not have shown it: those who
 * hold it already are left alone. The first refusal stops it.
 *
 * @param fetch The platform API with the session of the page.
 * @param input The role or permission, the principals and the reach.
 * @returns The principals given it.
 */
export async function assignTo(
  fetch: PlatformFetch,
  input: IAssignToArgs,
): Promise<readonly IPrincipalReference[]> {
  const { kind, targetId } = input;
  const given: IPrincipalReference[] = [];
  for (const subject of input.principals) {
    if ((await readDirectAccessIds(fetch, { subject, kind })).has(targetId)) continue;
    await assignAccess(fetch, {
      subject,
      kind,
      ids: [targetId],
      isIncludingSubteams: input.isIncludingSubteams,
    });
    given.push(subject);
  }
  return given;
}
