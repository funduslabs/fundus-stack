import { Button } from "@fundusstack/module-sdk/components";
import { Pencil } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import { EditCustomerServiceDialog } from "./EditCustomerServiceDialog.tsx";

/**
 * The button on the page of a customer service that opens the form with its settings.
 *
 * @param props The service as read.
 * @returns The button and, while it is open, the dialog.
 */
export function EditCustomerServiceButton({ service }: ICustomerServiceProps): JSX.Element {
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
        <EditCustomerServiceDialog
          service={service}
          onClose={() => setIsEditing(false)}
          returnFocusTo={button}
        />
      )}
    </>
  );
}
