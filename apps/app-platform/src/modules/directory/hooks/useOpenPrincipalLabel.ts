import { useState } from "react";
import type { IPrincipalDrawerProps } from "../interfaces/IPrincipalDrawerProps.ts";
import type { ITeamMemberLabel } from "../interfaces/ITeamMemberLabel.ts";
import { useTeamMemberLabels } from "./useTeamMemberLabels.ts";

/**
 * The name and email of what is open in the drawer. They stay as they were while the drawer closes, also when the
 * user, team or service account was just deleted and has no name any more.
 *
 * @param props The principal and whether the drawer is open.
 * @returns The label.
 */
export function useOpenPrincipalLabel({
  principal,
  isOpen,
}: Pick<IPrincipalDrawerProps, "principal" | "isOpen">): ITeamMemberLabel {
  const current = useTeamMemberLabels([principal])(principal);
  const [label, setLabel] = useState(current);
  const hasChanged = label.name !== current.name || label.email !== current.email;
  if (isOpen && hasChanged) setLabel(current);
  return label;
}
