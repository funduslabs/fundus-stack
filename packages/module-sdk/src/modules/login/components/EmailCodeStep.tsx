import type { FormEvent, JSX } from "react";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { SIX_DIGITS } from "../constants/SIX_DIGITS.ts";
import { useCodeFor } from "../hooks/useCodeFor.ts";
import type { IEmailCodeStepProps } from "../interfaces/IEmailCodeStepProps.ts";
import { CodeInput } from "./CodeInput.tsx";
import { CodeMissingNote } from "./CodeMissingNote.tsx";
import { ResendButton } from "./ResendButton.tsx";
import { SubmitButton } from "./SubmitButton.tsx";

/**
 * The step that asks for the 6-digit code from the email.
 *
 * @param props See {@link IEmailCodeStepProps}.
 * @returns The code form, the button that sends a new code and what to do when none comes.
 */
export function EmailCodeStep(props: IEmailCodeStepProps): JSX.Element {
  const { step, isPending, isAttemptsShown, onEmailCodeSubmit } = props;
  const t = useUiTranslation();
  const [code, setCode] = useCodeFor(step.resendAvailableAt);
  const isBlocked = props.disabledActions.includes("submit");
  const attempts =
    isAttemptsShown && step.attemptsRemaining !== undefined
      ? t("loginScreen.attemptsRemaining", { count: step.attemptsRemaining })
      : undefined;
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isPending && !isBlocked && SIX_DIGITS.test(code)) void onEmailCodeSubmit?.(code);
  }
  function handleCodeChange(value: string): void {
    setCode(value);
  }
  return (
    <>
      <Form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <CodeInput
          label={t("loginScreen.emailCode")}
          description={attempts}
          value={code}
          onChange={handleCodeChange}
          isPending={isPending}
        />
        <SubmitButton isDisabled={isBlocked} isPending={isPending}>
          {t.fixed("loginScreen.verify")}
        </SubmitButton>
      </Form>
      <ResendButton key={step.resendAvailableAt} {...props} resendAvailableAt={step.resendAvailableAt} />
      <CodeMissingNote key={step.email} />
    </>
  );
}
