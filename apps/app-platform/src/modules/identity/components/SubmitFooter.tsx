import { Button, DialogClose, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { ISubmitFooterProps } from "../interfaces/ISubmitFooterProps.ts";

/**
 * The buttons of a form in a dialog: cancel, which closes the dialog, and submit.
 *
 * @param props See {@link ISubmitFooterProps}.
 * @returns The dialog's footer.
 */
export function SubmitFooter({ submitLabel, isPending, disabled = false }: ISubmitFooterProps): JSX.Element {
  const t = useIdentityText();
  return (
    <DialogFooter>
      <DialogClose asChild>
        <Button type="button" variant="ghost" disabled={isPending}>
          {t.fixed("cancel")}
        </Button>
      </DialogClose>
      <Button type="submit" variant="primary" disabled={disabled} isLoading={isPending}>
        {submitLabel}
      </Button>
    </DialogFooter>
  );
}
