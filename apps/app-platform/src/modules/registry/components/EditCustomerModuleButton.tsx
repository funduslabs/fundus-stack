import { Button } from "@fundusstack/module-sdk/components";
import { Pencil } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import { EditCustomerModuleDialog } from "./EditCustomerModuleDialog.tsx";

/**
 * The button on the page of a customer module that opens the form with its settings.
 *
 * @param props The module as read.
 * @returns The button and, while it is open, the dialog.
 */
export function EditCustomerModuleButton({ module }: ICustomerModuleProps): JSX.Element {
  const t = useRegistryText();
  const button = useRef<HTMLButtonElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  return (
    <>
      <Button ref={button} onClick={() => setIsEditing(true)}>
        <Pencil aria-hidden />
        {t.fixed("edit")}
      </Button>
      {isEditing && (
        <EditCustomerModuleDialog
          module={module}
          onClose={() => setIsEditing(false)}
          returnFocusTo={button}
        />
      )}
    </>
  );
}
