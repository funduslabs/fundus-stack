import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegisterFooterProps } from "../interfaces/IRegisterFooterProps.ts";

/**
 * Cancel and register, at the foot of the dialog that registers a service.
 *
 * @param props Whether it waits for the platform, and what cancels.
 * @returns The footer.
 */
export function RegisterFooter({ isPending, onCancel }: IRegisterFooterProps): JSX.Element {
  const t = useRegistryText();
  return (
    <DialogFooter>
      <Button type="button" variant="secondary" disabled={isPending} onClick={onCancel}>
        {t.fixed("cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending}>
        {t.fixed("submit")}
      </Button>
    </DialogFooter>
  );
}
