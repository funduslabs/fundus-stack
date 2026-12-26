import { type JSX, type KeyboardEvent, useState } from "react";
import { useFieldControl } from "../../components/hooks/useFieldControl.ts";
import { cn } from "../../components/services/cn.ts";
import { fieldBoxVariants } from "../../components/services/fieldBoxVariants.ts";
import { SECRET_VALUE_MAX_ROWS } from "../constants/SECRET_VALUE_MAX_ROWS.ts";
import type { ISecretValueInputProps } from "../interfaces/ISecretValueInputProps.ts";
import { SecretValueToggle } from "./SecretValueToggle.tsx";

/**
 * The input of the value of a new secret: masked, with a button that shows
 * the value while the user checks it. It is a text area, because a one-line
 * input drops the line breaks of a pasted key; it is as high as the value has
 * lines. While masked, Enter submits the form as in a one-line input, so no
 * line break gets into the value unseen. Browsers neither fill nor remember it.
 *
 * @param props See {@link ISecretValueInputProps}; inside a `Field`, id and state come from the field.
 * @returns The input with its button.
 */
export function SecretValueInput({ value, onChange, disabled }: ISecretValueInputProps): JSX.Element {
  const [isShown, setIsShown] = useState(false);
  const { labelId: _labelId, ...control } = useFieldControl({ required: true, disabled });
  function handleToggle(): void {
    setIsShown((current) => !current);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key !== "Enter" || isShown || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }
  return (
    <div data-slot="secret-value-input" className={cn(fieldBoxVariants(), "h-auto items-start")}>
      <textarea
        name="value"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        rows={Math.min(value.split("\n").length, SECRET_VALUE_MAX_ROWS)}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        className={cn(
          "min-w-0 flex-1 resize-none [scrollbar-width:none] overflow-auto bg-transparent py-1.5 font-mono whitespace-pre outline-none disabled:cursor-not-allowed",
          !isShown && "[-webkit-text-security:disc]",
        )}
        {...control}
      />
      <SecretValueToggle isShown={isShown} disabled={disabled} onToggle={handleToggle} />
    </div>
  );
}
