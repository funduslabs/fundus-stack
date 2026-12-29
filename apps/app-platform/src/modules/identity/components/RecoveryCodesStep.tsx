import {
  Button,
  Checkbox,
  CopyButton,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
} from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IRecoveryCodesStepProps } from "../interfaces/IRecoveryCodesStepProps.ts";

/**
 * Recovery codes, shown once, until the user confirms that they saved them.
 *
 * @param props See {@link IRecoveryCodesStepProps}.
 * @returns The codes, a button that copies them, the confirmation and the button that closes.
 */
export function RecoveryCodesStep({ codes, onDone }: IRecoveryCodesStepProps): JSX.Element {
  const t = useIdentityText();
  const [isSaved, setIsSaved] = useState(false);
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    setIsSaved(checked === true);
  }
  function handleDoneClick(): void {
    onDone();
  }
  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.fixed("codesTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("codesDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <ol
          aria-label={t("codesList")}
          tabIndex={-1}
          data-autofocus
          className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-md border border-border bg-surface-sunken p-4 text-center font-mono text-base text-fg"
        >
          {codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ol>
        <CopyButton value={`${codes.join("\n")}\n`} label={t("copyCodes")} className="self-center" />
        <Field label={t.fixed("codesSaved")} orientation="horizontal">
          <Checkbox checked={isSaved} onCheckedChange={handleCheckedChange} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" disabled={!isSaved} onClick={handleDoneClick}>
          {t.fixed("done")}
        </Button>
      </DialogFooter>
    </>
  );
}
