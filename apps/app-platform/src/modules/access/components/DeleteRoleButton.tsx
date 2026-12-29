import { Button } from "@fundusstack/module-sdk/components";
import { Trash2 } from "lucide-react";
import { type JSX, useState } from "react";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IDeleteRoleButtonProps } from "../interfaces/IDeleteRoleButtonProps.ts";
import { DeleteRoleDialog } from "./DeleteRoleDialog.tsx";

/**
 * Deletes a custom role after asking.
 *
 * @param props The role as read and its name.
 * @returns The button with its question.
 */
export function DeleteRoleButton({ version, name }: IDeleteRoleButtonProps): JSX.Element {
  const t = useAccessText();
  const [isAsking, setIsAsking] = useState(false);
  function handleClick(): void {
    setIsAsking(true);
  }
  return (
    <>
      <Button variant="danger" onClick={handleClick}>
        <Trash2 /> {t.fixed("rolesDelete")}
      </Button>
      <DeleteRoleDialog version={version} name={name} open={isAsking} onOpenChange={setIsAsking} />
    </>
  );
}
