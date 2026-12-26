import { IconButton } from "@fundusstack/module-sdk/components";
import { X } from "lucide-react";
import type { JSX } from "react";
import type { IRemoveTeamMemberButtonProps } from "../interfaces/IRemoveTeamMemberButtonProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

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
  const t = useDirectoryText();
  function handleClick(): void {
    onRemove(member);
  }
  return (
    <IconButton
      label={t("membersRemove", { name })}
      icon={<X />}
      variant="danger-ghost"
      size="sm"
      disabled={isRemoving}
      onClick={handleClick}
    />
  );
}
