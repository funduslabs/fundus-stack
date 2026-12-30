import { DialogDescription, DialogHeader, DialogTitle } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IStepUpFormProps } from "../interfaces/IStepUpFormProps.ts";
import { StepUpForm } from "./StepUpForm.tsx";

/**
 * Asks for a new proof of identity, as the content of `StepUpDialog` or as
 * a step of a dialog that is already open.
 *
 * @param props See {@link IStepUpFormProps}.
 * @returns The title and the form.
 */
export function StepUpStep(props: IStepUpFormProps): JSX.Element {
  const t = useIdentityText();
  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.fixed("stepUpTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("stepUpDescription")}</DialogDescription>
      </DialogHeader>
      <StepUpForm {...props} />
    </>
  );
}
