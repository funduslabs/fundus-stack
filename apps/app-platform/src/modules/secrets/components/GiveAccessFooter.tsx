import { FormProblem, Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IGiveAccessFooterProps } from "../interfaces/IGiveAccessFooterProps.ts";

/**
 * Cancel, and giving the right once somebody is chosen.
 *
 * @param props The state of the form and what closes the dialog.
 * @returns The footer.
 */
export function GiveAccessFooter({ form, onCancel }: IGiveAccessFooterProps): JSX.Element {
  const t = useSecretsText();
  return (
    <DialogFooter>
      <div className="max-sm:order-last sm:me-auto sm:self-center">
        <FormProblem problem={form.selected.size === 0 && t.fixed("accessGiveMissing")} />
      </div>
      <Button type="button" onClick={onCancel}>
        {t.fixed("cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={form.isPending}>
        {t.fixed("accessGiveSubmit")}
      </Button>
    </DialogFooter>
  );
}
