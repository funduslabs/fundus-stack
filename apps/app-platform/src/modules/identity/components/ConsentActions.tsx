import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IConsentActionsProps } from "../interfaces/IConsentActionsProps.ts";

/**
 * Deny and allow; both are off while the answer is saved and after.
 *
 * @param props See {@link IConsentActionsProps}.
 * @returns The buttons.
 */
export function ConsentActions({ language, isBusy, onDecide }: IConsentActionsProps): JSX.Element {
  const t = useAuthText(language);
  function handleDeny(): void {
    onDecide(false);
  }
  function handleAllow(): void {
    onDecide(true);
  }
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button className="flex-1" size="lg" disabled={isBusy} onClick={handleDeny}>
        {t.fixed("consentDeny")}
      </Button>
      <Button
        className="flex-1"
        size="lg"
        variant="primary"
        isLoading={isBusy}
        disabled={isBusy}
        onClick={handleAllow}
      >
        {t.fixed("consentAllow")}
      </Button>
    </div>
  );
}
