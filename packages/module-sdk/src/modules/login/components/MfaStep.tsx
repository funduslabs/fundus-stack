import { type FormEvent, type JSX, useState } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { SIX_DIGITS } from "../constants/SIX_DIGITS.ts";
import { useModeFocus } from "../hooks/useModeFocus.ts";
import type { IMfaMode } from "../interfaces/IMfaMode.ts";
import type { IMfaStepProps } from "../interfaces/IMfaStepProps.ts";
import { MfaCodeField } from "./MfaCodeField.tsx";
import { SubmitButton } from "./SubmitButton.tsx";

/**
 * The step that asks for an authenticator code, or for a recovery code instead.
 *
 * @param props See {@link IMfaStepProps}.
 * @returns The form and the button that switches between the two codes.
 */
export function MfaStep({ isPending, disabledActions, onMfaSubmit }: IMfaStepProps): JSX.Element {
  const t = useUiTranslation();
  const [mode, setMode] = useState<IMfaMode>("code");
  const [codes, setCodes] = useState<Readonly<Record<IMfaMode, string>>>({ code: "", recovery: "" });
  const form = useModeFocus(mode);
  const isBlocked = disabledActions.includes("submit");
  const isCode = mode === "code";
  const isValid = isCode ? SIX_DIGITS.test(codes.code) : codes.recovery.trim() !== "";
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (isPending || isBlocked || !isValid) return;
    // The API normalises recovery codes (case, dash); the screen passes them as entered.
    void onMfaSubmit?.(isCode ? { code: codes.code } : { recoveryCode: codes.recovery.trim() });
  }
  function handleCodeChange(value: string): void {
    setCodes({ ...codes, [mode]: value });
  }
  function handleSwitchClick(): void {
    setMode(isCode ? "recovery" : "code");
  }
  return (
    <>
      <Form ref={form} onSubmit={handleSubmit} className="flex flex-col gap-3">
        <MfaCodeField
          key={mode}
          mode={mode}
          value={codes[mode]}
          onChange={handleCodeChange}
          isPending={isPending}
        />
        <SubmitButton isDisabled={isBlocked} isPending={isPending}>
          {t.fixed("loginScreen.verify")}
        </SubmitButton>
      </Form>
      <Button variant="ghost" className="self-center" disabled={isPending} onClick={handleSwitchClick}>
        {t.fixed(isCode ? "loginScreen.useRecoveryCode" : "loginScreen.useAuthenticatorCode")}
      </Button>
    </>
  );
}
