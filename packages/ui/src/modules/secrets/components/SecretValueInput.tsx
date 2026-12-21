import { Eye, EyeOff } from "lucide-react";
import { type JSX, useState } from "react";
import { IconButton } from "../../../components/IconButton.tsx";
import { Input } from "../../../components/Input.tsx";
import { useUiTranslation } from "../../../hooks/useUiTranslation.ts";
import type { ISecretValueInputProps } from "../interfaces/ISecretValueInputProps.ts";

/**
 * The input of the value of a new secret: masked, with a button that shows
 * the value while the user checks it. Browsers neither fill nor remember it.
 *
 * @param props See {@link ISecretValueInputProps}; inside a `Field`, id and state come from the field.
 * @returns The input with its button.
 */
export function SecretValueInput({ value, onChange, disabled }: ISecretValueInputProps): JSX.Element {
  const t = useUiTranslation();
  const [isShown, setIsShown] = useState(false);
  function handleToggle(): void {
    setIsShown((current) => !current);
  }
  return (
    <Input
      type={isShown ? "text" : "password"}
      name="value"
      autoComplete="off"
      spellCheck={false}
      required
      value={value}
      onChange={onChange}
      disabled={disabled}
      inputClassName="font-mono"
      trailing={
        <IconButton
          size="sm"
          label={isShown ? t("secretCreateForm.hideValue") : t("secretCreateForm.showValue")}
          icon={isShown ? <EyeOff /> : <Eye />}
          aria-pressed={isShown}
          disabled={disabled}
          onClick={handleToggle}
          className="-mr-2"
        />
      }
    />
  );
}
