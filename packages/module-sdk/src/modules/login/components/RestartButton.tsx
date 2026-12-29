import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IRestartButtonProps } from "../interfaces/IRestartButtonProps.ts";

/**
 * "Use another address": drops the sign-in and starts again with the email.
 *
 * @param props See {@link IRestartButtonProps}.
 * @returns A quiet button below the step.
 */
export function RestartButton({ isPending, onRestart }: IRestartButtonProps): JSX.Element {
  const t = useUiTranslation();
  function handleClick(): void {
    void onRestart?.();
  }
  return (
    <Button variant="ghost" className="self-center" disabled={isPending} onClick={handleClick}>
      {t.fixed("loginScreen.restart")}
    </Button>
  );
}
