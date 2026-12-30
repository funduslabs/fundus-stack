import { type FormEvent, type JSX, useRef, useState } from "react";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { EMAIL_ADDRESS } from "../constants/EMAIL_ADDRESS.ts";
import { useFocusWhen } from "../hooks/useFocusWhen.ts";
import type { IEmailFormProps } from "../interfaces/IEmailFormProps.ts";
import { EmailField } from "./EmailField.tsx";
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
    if (!isPending && !isBlocked && EMAIL_ADDRESS.test(email.trim())) void onEmailSubmit?.(email.trim());
  }
  return (
    <Form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <EmailField ref={emailInput} value={email} onChange={setEmail} isPending={isPending} />
      <SubmitButton isDisabled={isBlocked} isPending={isPending}>
        {t.fixed("loginScreen.emailSubmit")}
      </SubmitButton>
    </Form>
  );
}
