import { type JSX, useState } from "react";
import { Button } from "../../components/components/Button.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { useSecondsUntil } from "../hooks/useSecondsUntil.ts";
import type { IResendButtonProps } from "../interfaces/IResendButtonProps.ts";

/**
 * Requests a new email code, once the platform allows it. Counts down until
 * then and announces when it becomes available.
 *
 * @param props See {@link IResendButtonProps}.
 * @returns The button, a note once no resend is left, and a live region.
 */
export function ResendButton({
  isPending,
  disabledActions,
  resendAvailableAt,
  onResendCode,
}: IResendButtonProps): JSX.Element {
  const t = useUiTranslation();
  const resendIn = useSecondsUntil(resendAvailableAt);
  const [isCoolingDown] = useState(resendIn !== null && resendIn > 0);
  const isAvailable = !isPending && !disabledActions.includes("resend") && resendIn === 0;
  function handleClick(): void {
    void onResendCode?.();
  }
  return (
    <>
      <Button className="w-full" disabled={!isAvailable} onClick={handleClick}>
        {resendIn ? t("loginScreen.resendIn", { seconds: resendIn }) : t.fixed("loginScreen.resend")}
      </Button>
      {resendIn === null && (
        <p className="text-center text-sm text-fg-muted">{t.fixed("loginScreen.resendExhausted")}</p>
      )}
      <output aria-live="polite" className="sr-only">
        {isCoolingDown && isAvailable ? t.fixed("loginScreen.resendAvailable") : ""}
      </output>
    </>
  );
}
