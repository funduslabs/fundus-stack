import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISsoButtonProps } from "../interfaces/ISsoButtonProps.ts";

/**
 * Starts the sign-in with one single sign-on method.
 *
 * @param props See {@link ISsoButtonProps}.
 * @returns A full-width button with the method's icon and name.
 */
export function SsoButton({ method, methodIcons, isPending, onSsoSignIn }: ISsoButtonProps): JSX.Element {
  const t = useUiTranslation();
  function handleClick(): void {
    void onSsoSignIn?.(method);
  }
  return (
    <Button size="lg" className="w-full" disabled={isPending} onClick={handleClick}>
      {methodIcons?.[method.id]}
      {t("loginScreen.continueWith", { method: method.label })}
    </Button>
  );
}
