import { Form, DialogBody } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { SIX_DIGITS } from "../constants/SIX_DIGITS.ts";
import { useCodeErrorText } from "../hooks/useCodeErrorText.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useReauthenticate } from "../hooks/useReauthenticate.ts";
import type { IReauthentication } from "../interfaces/IReauthentication.ts";
import type { IStepUpFormProps } from "../interfaces/IStepUpFormProps.ts";
import { StepUpField } from "./StepUpField.tsx";
import { SubmitFooter } from "./SubmitFooter.tsx";

/**
 * The form of `StepUpStep`: confirms the session with a code of an
 * authenticator app or a recovery code. Cancel closes the dialog.
 *
 * @param props See {@link IStepUpFormProps}.
 * @returns The form with its field and buttons.
 */
export function StepUpForm({ onSettled, isChanging = false }: IStepUpFormProps): JSX.Element {
  const t = useIdentityText();
  const codeErrorText = useCodeErrorText();
  const reauthenticate = useReauthenticate();
  const isPending = reauthenticate.isPending || isChanging;
  const [kind, setKind] = useState<IReauthentication["kind"]>("code");
  const [value, setValue] = useState("");
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const isValid = kind === "code" ? SIX_DIGITS.test(value) : value.trim() !== "";
    if (!isValid || isPending) return;
    reauthenticate.mutate({ kind, value: value.trim() }, { onSuccess: () => onSettled(true) });
  }
  function handleValueChange(next: string): void {
    setValue(next);
  }
  function handleKindChange(next: IReauthentication["kind"]): void {
    setKind(next);
    setValue("");
    reauthenticate.reset();
  }
  return (
    <Form onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col items-start gap-3">
        <StepUpField
          kind={kind}
          value={value}
          error={codeErrorText(reauthenticate.error)}
          disabled={isPending}
          onChange={handleValueChange}
          onKindChange={handleKindChange}
        />
      </DialogBody>
      <SubmitFooter submitLabel={t.fixed("confirm")} isPending={isPending} />
    </Form>
  );
}
