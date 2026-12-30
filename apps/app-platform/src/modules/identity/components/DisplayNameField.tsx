import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IDisplayNameFieldProps } from "../interfaces/IDisplayNameFieldProps.ts";

/**
 * The name others in the organization see, entered when accepting an invitation.
 *
 * @param props See {@link IDisplayNameFieldProps}.
 * @returns The field.
 */
export function DisplayNameField({
  language,
  value,
  disabled,
  onChange,
}: IDisplayNameFieldProps): JSX.Element {
  const t = useAuthText(language);
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value);
  }
  return (
    <Field
      isMissing={value.trim() === ""}
      label={t.fixed("invitationDisplayName")}
      description={t.fixed("invitationDisplayNameDescription")}
    >
      <Input
        name="display-name"
        autoComplete="name"
        maxLength={120}
        required
        size="lg"
        disabled={disabled}
        value={value}
        onChange={handleChange}
      />
    </Field>
  );
}
