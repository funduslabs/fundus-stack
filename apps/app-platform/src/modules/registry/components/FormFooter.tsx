import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IFormFooterProps } from "../interfaces/IFormFooterProps.ts";

/**
 * Cancel and submit, at the foot of the dialogs that register or change a module or service.
 *
 * @param props The label of the submit button, whether it waits for the platform, and what cancels.
 * @returns The footer.
 */
export function FormFooter({ submit, isPending, onCancel }: IFormFooterProps): JSX.Element {
  const t = useRegistryText();
  return (
    <DialogFooter>
      <Button type="button" variant="secondary" disabled={isPending} onClick={onCancel}>
        {t.fixed("cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending}>
        {submit}
      </Button>
    </DialogFooter>
  );
}
