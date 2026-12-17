import { Button } from "@fundusstack/ui";
import { Pencil } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { DeleteTeamButton } from "./DeleteTeamButton.tsx";
import type { ITeamHeaderProps } from "../interfaces/ITeamHeaderProps.ts";

/**
 * Renames and deletes a team.
 *
 * @param props The team and how to rename it.
 * @returns The buttons.
 */
export function TeamActions({ team, onEdit }: ITeamHeaderProps): JSX.Element {
  const { i18n } = useHost();
  const { resource, etag } = team;
  return (
    <>
      <Button onClick={onEdit}>
        <Pencil /> {i18n.t("orgAccess.teams.edit")}
      </Button>
      <DeleteTeamButton version={{ id: resource.id, etag }} name={resource.attributes.name ?? resource.id} />
    </>
  );
}
