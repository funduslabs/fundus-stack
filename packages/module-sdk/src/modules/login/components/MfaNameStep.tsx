import { type ChangeEvent, type FormEvent, type JSX, useState } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IMfaNameStepProps } from "../interfaces/IMfaNameStepProps.ts";
import { SubmitButton } from "./SubmitButton.tsx";

/**
 * The first step of the MFA enrolment: the name of the authenticator app.
 *
 * @param props See {@link IMfaNameStepProps}.
 * @returns The name form.
 */
export function MfaNameStep({ isPending, disabledActions, onMfaEnroll }: IMfaNameStepProps): JSX.Element {
  const t = useUiTranslation();
  const [name, setName] = useState("");
  const isBlocked = disabledActions.includes("submit");
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isPending && !isBlocked && name.trim() !== "") void onMfaEnroll?.(name.trim());
  }
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setName(event.target.value);
  }
  return (
    <Form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Field
        isMissing={name.trim() === ""}
        label={t.fixed("loginScreen.appName")}
        description={t.fixed("loginScreen.appNameDescription")}
      >
        <Input
          name="mfa-name"
          autoComplete="off"
          maxLength={120}
          required
          size="lg"
          disabled={isPending}
          value={name}
          onChange={handleChange}
          data-autofocus
        />
      </Field>
      <SubmitButton isDisabled={isBlocked} isPending={isPending}>
        {t.fixed("loginScreen.enrollSubmit")}
      </SubmitButton>
    </Form>
  );
}
