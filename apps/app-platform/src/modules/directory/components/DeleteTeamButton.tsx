import { Button } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { type JSX, useState } from "react";
import type { IDeleteTeamButtonProps } from "../interfaces/IDeleteTeamButtonProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { DeleteTeamDialog } from "./DeleteTeamDialog.tsx";

/**
 * Deletes a team after asking, and goes back to the teams unless told otherwise.
 *
 * @param props The team as read, its name and what follows.
 * @returns The button with its question.
 */
export function DeleteTeamButton({ version, name, onDeleted }: IDeleteTeamButtonProps): JSX.Element {
  const t = useDirectoryText();
  const navigate = useNavigate();
  const [isAsking, setIsAsking] = useState(false);
  function handleClick(): void {
    setIsAsking(true);
  }
  function handleDeleted(): void {
    if (onDeleted === undefined) void navigate({ to: "/organization/teams" });
    else onDeleted();
  }
  return (
    <>
      <Button variant="danger" onClick={handleClick}>
        <Trash2 /> {t.fixed("teamsDelete")}
      </Button>
      <DeleteTeamDialog
        version={version}
        name={name}
        open={isAsking}
        onOpenChange={setIsAsking}
        onDeleted={handleDeleted}
      />
    </>
  );
}
