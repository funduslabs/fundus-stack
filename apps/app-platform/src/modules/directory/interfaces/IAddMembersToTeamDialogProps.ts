import type { IAddTeamMembersDialogProps } from "./IAddTeamMembersDialogProps.ts";

/** Props of `AddMembersToTeamDialog`. */
export type IAddMembersToTeamDialogProps = Omit<IAddTeamMembersDialogProps, "members">;
