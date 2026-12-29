import { Button } from "@fundusstack/module-sdk/components";
import { Pencil } from "lucide-react";
import type { JSX } from "react";
import { DeleteTeamButton } from "./DeleteTeamButton.tsx";
import type { ITeamActionsProps } from "../interfaces/ITeamActionsProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Edits and deletes a team; one that a directory maintains is deleted there.
 *
 * @param props The team, how to edit it and what follows once it is deleted.
 * @returns The buttons.
 */
export function TeamActions({ team, onEdit, onDeleted }: ITeamActionsProps): JSX.Element {
  const t = useDirectoryText();
  const { resource, etag } = team;
  return (
    <>
      <Button onClick={onEdit}>
        <Pencil /> {t.fixed("teamsEdit")}
      </Button>
      {resource.attributes.managedBy == null && (
        <DeleteTeamButton
          version={{ id: resource.id, etag }}
          name={resource.attributes.name ?? resource.id}
          onDeleted={onDeleted}
        />
      )}
    </>
  );
}
