import {
  DialogBody,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  QrCode,
} from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { SIX_DIGITS } from "../constants/SIX_DIGITS.ts";
import { useCodeErrorText } from "../hooks/useCodeErrorText.ts";
import { useConfirmMfaFactor } from "../hooks/useConfirmMfaFactor.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IAddScanStepProps } from "../interfaces/IAddScanStepProps.ts";
import { manualKeyOf } from "../services/manualKeyOf.ts";
import { CodeInput } from "./CodeInput.tsx";
import { ManualKey } from "./ManualKey.tsx";
import { SubmitFooter } from "./SubmitFooter.tsx";

/**
 * The second step of adding an authenticator app: scan the QR code, then
 * confirm the first code, which activates the app.
 *
 * @param props See {@link IAddScanStepProps}.
 * @returns The QR code, the key to type in by hand and the code form.
 */
export function AddScanStep({ factor, onConfirmed }: IAddScanStepProps): JSX.Element {
  const t = useIdentityText();
  const codeErrorText = useCodeErrorText();
  const confirm = useConfirmMfaFactor();
  const [code, setCode] = useState("");
  const manualKey = manualKeyOf(factor.otpauthUri);
  function handleCodeChange(next: string): void {
    setCode(next);
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (SIX_DIGITS.test(code)) confirm.mutate({ id: factor.id, code }, { onSuccess: onConfirmed });
  }
  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{t.fixed("addTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("addScanDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <QrCode value={factor.otpauthUri} label={t("qrCode")} className="size-48 self-center" />
        {manualKey !== undefined && <ManualKey manualKey={manualKey} />}
        <CodeInput
          label={t("code")}
          value={code}
          error={codeErrorText(confirm.error)}
          disabled={confirm.isPending}
          onChange={handleCodeChange}
        />
      </DialogBody>
      <SubmitFooter
        submitLabel={t.fixed("confirm")}
        isPending={confirm.isPending}
        disabled={!SIX_DIGITS.test(code)}
      />
    </form>
  );
}
