import { IconButton } from "@fundusstack/ui";
import { X } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRemoveTeamMemberButtonProps } from "../interfaces/IRemoveTeamMemberButtonProps.ts";

/**
 * Removes a member from a team.
 *
 * @param props The member, its name, and the removal.
 * @returns The button.
 */
export function RemoveTeamMemberButton({
  member,
  name,
  isRemoving,
  onRemove,
}: IRemoveTeamMemberButtonProps): JSX.Element {
  const { i18n } = useHost();
  function handleClick(): void {
    onRemove(member);
  }
  return (
    <IconButton
      label={i18n.t("orgAccess.members.remove", { name })}
      icon={<X />}
      variant="danger-ghost"
      size="sm"
      disabled={isRemoving}
      onClick={handleClick}
    />
  );
}
