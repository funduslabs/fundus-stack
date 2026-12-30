import type { ChangeEvent, JSX } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { EMAIL_ADDRESS } from "../constants/EMAIL_ADDRESS.ts";
import type { IEmailFieldProps } from "../interfaces/IEmailFieldProps.ts";

/**
 * The field for the email address to sign in with.
 *
 * @param props See {@link IEmailFieldProps}.
 * @returns The labelled field, which says when the entry is no email address.
 */
export function EmailField({ ref, value, onChange, isPending }: IEmailFieldProps): JSX.Element {
  const t = useUiTranslation();
  const email = value.trim();
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value);
  }
  return (
    <Field
      label={t.fixed("loginScreen.email")}
      isMissing={email === ""}
      problem={email !== "" && !EMAIL_ADDRESS.test(email) && t.fixed("loginScreen.emailInvalid")}
    >
      <Input
        ref={ref}
        type="email"
        name="email"
        autoComplete="username"
        required
        size="lg"
        disabled={isPending}
        value={value}
        onChange={handleChange}
        data-autofocus
      />
    </Field>
  );
}
