import type { ITeamDraft } from "../interfaces/ITeamDraft.ts";
import type { ITeamSubmission } from "../interfaces/ITeamSubmission.ts";
import { teamMemberOf } from "./teamMemberOf.ts";

/**
 * What the form of a team submits.
 *
 * @param draft The team as typed.
 * @returns The team, with the texts trimmed, and what it gets once it exists.
 */
export function teamSubmissionOf(draft: ITeamDraft): ITeamSubmission {
  return {
    team: { name: draft.name.trim(), description: draft.description.trim(), parentId: draft.parentId },
    additions: {
      members: draft.memberKeys.flatMap((key) => teamMemberOf(key) ?? []),
      roleIds: draft.roleIds,
    },
  };
}
