import { Eye, EyeOff } from "lucide-react";
import type { JSX } from "react";
import { IconButton } from "../../components/components/IconButton.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretValueToggleProps } from "../interfaces/ISecretValueToggleProps.ts";

/**
 * The button of a `SecretValueInput` that shows or hides the value.
 *
 * @param props See {@link ISecretValueToggleProps}.
 * @returns The button.
 */
export function SecretValueToggle({ isShown, disabled, onToggle }: ISecretValueToggleProps): JSX.Element {
  const t = useUiTranslation();
  function handleClick(): void {
    onToggle();
  }
  return (
    <IconButton
      size="sm"
      label={isShown ? t("secretCreateForm.hideValue") : t("secretCreateForm.showValue")}
      icon={isShown ? <EyeOff /> : <Eye />}
      aria-pressed={isShown}
      disabled={disabled}
      onClick={handleClick}
      className="-mr-2"
    />
  );
}
