import { type ChangeEvent, type FormEvent, type JSX, useRef, useState } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { useFocusWhen } from "../hooks/useFocusWhen.ts";
import type { IEmailFormProps } from "../interfaces/IEmailFormProps.ts";
import { SubmitButton } from "./SubmitButton.tsx";

/**
 * The form that asks for the email address to send a code to.
 *
 * @param props See {@link IEmailFormProps}.
 * @returns The email field and its submit button.
 */
export function EmailForm({
  isPending,
  disabledActions,
  shouldFocus,
  onEmailSubmit,
}: IEmailFormProps): JSX.Element {
  const t = useUiTranslation();
  const [email, setEmail] = useState("");
  const emailInput = useRef<HTMLInputElement>(null);
  useFocusWhen(emailInput, shouldFocus);
  const isBlocked = disabledActions.includes("submit");
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isPending && !isBlocked && email.trim() !== "") void onEmailSubmit?.(email.trim());
  }
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setEmail(event.target.value);
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Field label={t.fixed("loginScreen.email")}>
        <Input
          ref={emailInput}
          type="email"
          name="email"
          autoComplete="username"
          required
          size="lg"
          disabled={isPending}
          value={email}
          onChange={handleChange}
          data-autofocus
        />
      </Field>
      <SubmitButton isDisabled={email.trim() === "" || isBlocked} isPending={isPending}>
        {t.fixed("loginScreen.emailSubmit")}
      </SubmitButton>
    </form>
  );
}
