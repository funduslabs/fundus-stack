import type { ChangeEvent } from "react";

/** A team as typed in its form. */
export interface ITeamDraft {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** The id of the team it goes below, or `undefined` for a top-level team. */
  readonly parentId: string | undefined;
  /** The first members of a new team, by `principalKey`. */
  readonly memberKeys: readonly string[];
  /** The ids of the roles of a new team. */
  readonly roleIds: readonly string[];
  /** Takes the name from its field. */
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the description from its field. */
  readonly handleDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Takes the parent from its field. */
  readonly handleParentChange: (parentId: string | undefined) => void;
  /** Takes the members from their field. */
  readonly handleMembersChange: (memberKeys: readonly string[]) => void;
  /** Takes the roles from their field. */
  readonly handleRolesChange: (roleIds: readonly string[]) => void;
}
