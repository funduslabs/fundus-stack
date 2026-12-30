import { type FormEvent, type JSX, useState } from "react";
import { QrCode } from "../../components/components/QrCode.tsx";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { SIX_DIGITS } from "../constants/SIX_DIGITS.ts";
import type { IMfaScanStepProps } from "../interfaces/IMfaScanStepProps.ts";
import { manualKeyOf } from "../services/manualKeyOf.ts";
import { CodeInput } from "./CodeInput.tsx";
import { ManualKey } from "./ManualKey.tsx";
import { SubmitButton } from "./SubmitButton.tsx";

/**
 * The second step of the MFA enrolment: scan the QR code, then enter the first code.
 *
 * @param props See {@link IMfaScanStepProps}.
 * @returns The QR code, the secret to type in by hand and the code form.
 */
export function MfaScanStep({
  isPending,
  disabledActions,
  otpauthUri,
  onMfaSubmit,
}: IMfaScanStepProps): JSX.Element {
  const t = useUiTranslation();
  const [code, setCode] = useState("");
  const manualKey = manualKeyOf(otpauthUri);
  const isBlocked = disabledActions.includes("submit");
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isPending && !isBlocked && SIX_DIGITS.test(code)) void onMfaSubmit?.({ code });
  }
  function handleCodeChange(value: string): void {
    setCode(value);
  }
  return (
    <>
      <QrCode value={otpauthUri} label={t("loginScreen.qrCode")} className="self-center" />
      {manualKey && <ManualKey manualKey={manualKey} />}
      <Form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <CodeInput
          label={t("loginScreen.authenticatorCode")}
          value={code}
          onChange={handleCodeChange}
          isPending={isPending}
        />
        <SubmitButton isDisabled={isBlocked} isPending={isPending}>
          {t.fixed("loginScreen.verify")}
        </SubmitButton>
      </Form>
    </>
  );
}
