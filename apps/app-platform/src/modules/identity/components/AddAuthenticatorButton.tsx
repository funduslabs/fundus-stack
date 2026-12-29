import { Button } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IAddAuthenticatorButtonProps } from "../interfaces/IAddAuthenticatorButtonProps.ts";
import { AddAuthenticatorDialog } from "./AddAuthenticatorDialog.tsx";

/**
 * Opens the dialog that adds an authenticator app.
 *
 * @param props See {@link IAddAuthenticatorButtonProps}.
 * @returns The button and its dialog.
 */
export function AddAuthenticatorButton({ disabled }: IAddAuthenticatorButtonProps): JSX.Element {
  const t = useIdentityText();
  const [isAdding, setIsAdding] = useState(false);
  function handleClick(): void {
    setIsAdding(true);
  }
  function handleOpenChange(open: boolean): void {
    setIsAdding(open);
  }
  return (
    <>
      <Button variant="primary" size="sm" disabled={disabled} onClick={handleClick}>
        {t.fixed("addApp")}
      </Button>
      <AddAuthenticatorDialog open={isAdding} onOpenChange={handleOpenChange} />
    </>
  );
}
