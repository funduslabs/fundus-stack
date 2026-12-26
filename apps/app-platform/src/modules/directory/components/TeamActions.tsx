import { Button } from "@fundusstack/module-sdk/components";
import { Pencil } from "lucide-react";
import type { JSX } from "react";
import { DeleteTeamButton } from "./DeleteTeamButton.tsx";
import type { ITeamHeaderProps } from "../interfaces/ITeamHeaderProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Renames and deletes a team.
 *
 * @param props The team and how to rename it.
 * @returns The buttons.
 */
export function TeamActions({ team, onEdit }: ITeamHeaderProps): JSX.Element {
  const t = useDirectoryText();
  const { resource, etag } = team;
  return (
    <>
      <Button onClick={onEdit}>
        <Pencil /> {t("teamsEdit")}
      </Button>
      <DeleteTeamButton version={{ id: resource.id, etag }} name={resource.attributes.name ?? resource.id} />
    </>
  );
}
