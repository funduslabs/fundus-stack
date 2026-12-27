import type { ReactNode } from "react";
import type { IAuthMethod } from "./IAuthMethod.ts";
import type { ILoginAction } from "./ILoginAction.ts";
import type { ILoginStep } from "./ILoginStep.ts";
import type { IMfaSubmission } from "./IMfaSubmission.ts";
import type { ISsoMethod } from "./ISsoMethod.ts";

/** Props of `LoginScreen`. */
export interface ILoginScreenProps {
  /** Shown in the title, e.g. "Fundus". */
  readonly productName: string;
  /** Sign-in methods offered on this host. */
  readonly methods: readonly IAuthMethod[];
  /** The current step, mapped from the sign-in's status. Defaults to `email`. */
  readonly step?: ILoginStep | undefined;
  /** The user chose a single sign-on method. */
  readonly onSsoSignIn?: ((method: ISsoMethod) => void | Promise<void>) | undefined;
  /** The user entered an email address to get a code. */
  readonly onEmailSubmit?: ((email: string) => void | Promise<void>) | undefined;
  /** The user entered the 6-digit code from the email. */
  readonly onEmailCodeSubmit?: ((code: string) => void | Promise<void>) | undefined;
  /** The user asked for a new email code. */
  readonly onResendCode?: (() => void | Promise<void>) | undefined;
  /** Called with the name of the authenticator app; answer with its `otpauthUri`. */
  readonly onMfaEnroll?: ((name: string) => void | Promise<void>) | undefined;
  /** The user entered an authenticator code or a recovery code. */
  readonly onMfaSubmit?: ((submission: IMfaSubmission) => void | Promise<void>) | undefined;
  /** The user confirmed the recovery codes; continue to the return target. */
  readonly onRecoveryCodesSaved?: (() => void | Promise<void>) | undefined;
  /** "Use another address": drop the sign-in and show `email` again. */
  readonly onRestart?: (() => void | Promise<void>) | undefined;
  /** Why the last attempt failed, shown above the step. */
  readonly error?: string | undefined;
  /** Disables the form while a request is in progress. */
  readonly isPending?: boolean | undefined;
  /** Turns off single actions while the rest stays usable (rate limits). */
  readonly disabledActions?: readonly ILoginAction[] | undefined;
  /** Product or customer logo. */
  readonly logo?: ReactNode | undefined;
  /** Icons for SSO buttons, by method id. */
  readonly methodIcons?: Readonly<Record<string, ReactNode>> | undefined;
  /** Shown below the card, e.g. links to the terms. */
  readonly footer?: ReactNode | undefined;
}
