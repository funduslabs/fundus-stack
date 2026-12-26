import type { IUiTranslate } from "../../components/interfaces/IUiTranslate.ts";
import type { ILoginStep } from "../interfaces/ILoginStep.ts";
import type { ILoginStepTexts } from "../interfaces/ILoginStepTexts.ts";

/**
 * The title and description of a step of the `LoginScreen`.
 *
 * @param step The current step.
 * @param productName The product the user signs in to.
 * @param t The UI kit's texts in the page's language.
 * @returns The texts above the step.
 */
export function loginStepTexts(step: ILoginStep, productName: string, t: IUiTranslate): ILoginStepTexts {
  switch (step.kind) {
    case "email":
      return { title: t("loginScreen.title", { productName }) };
    case "email-code":
      return {
        title: t("loginScreen.emailCodeTitle"),
        description: t("loginScreen.emailCodeSent", { email: step.email }),
      };
    case "mfa":
      return { title: t("loginScreen.mfaTitle") };
    case "mfa-enrollment":
      return {
        title: t("loginScreen.enrollTitle"),
        description: step.otpauthUri ? t("loginScreen.scanDescription") : t("loginScreen.enrollDescription"),
      };
    case "recovery-codes":
      return {
        title: t("loginScreen.recoveryCodesTitle"),
        description: t("loginScreen.recoveryCodesDescription"),
      };
  }
}
