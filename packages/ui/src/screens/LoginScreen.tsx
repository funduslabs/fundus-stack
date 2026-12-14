import { Download } from "lucide-react";
import { type FormEvent, type JSX, type ReactNode, useEffect, useRef, useState } from "react";
import { Alert } from "../components/Alert.tsx";
import { Button } from "../components/Button.tsx";
import { Checkbox } from "../components/Checkbox.tsx";
import { CopyButton } from "../components/CopyButton.tsx";
import { Field } from "../components/Field.tsx";
import { Input } from "../components/Input.tsx";
import { QrCode } from "../components/QrCode.tsx";
import { Separator } from "../components/Separator.tsx";
import { AuthLayout } from "../layouts/AuthLayout.tsx";
import type { IAuthMethod } from "../interfaces/IAuthMethod.ts";
import type { ISsoMethod } from "../interfaces/ISsoMethod.ts";
import { emailCodeMethod } from "../lib/emailCodeMethod.ts";
import { ssoMethods } from "../lib/ssoMethods.ts";

/**
 * Where the sign-in stands. The host maps the status of the platform's
 * `/auth/sign-ins` API one to one (ADR 0014); the screen invents no state.
 */
export type LoginStep =
  /** No sign-in yet, or one that `failed` or `expired` (pass `error`). */
  | { kind: "email" }
  /** `code_sent`. */
  | {
      kind: "email-code";
      /** The address the code was sent to, as entered. */
      email: string;
      /** When a new code may be requested; `null` once no resend is left. */
      resendAvailableAt: string | null;
      attemptsRemaining?: number | undefined;
    }
  /** `mfa_required`. */
  | { kind: "mfa" }
  /**
   * `mfa_enrollment_required`. Without `otpauthUri` the screen asks for the
   * app's name; with the URI from `enroll-mfa` it shows the QR code.
   */
  | { kind: "mfa-enrollment"; otpauthUri?: string | undefined }
  /** `completed` with `meta.recoveryCodes`: shown once, then confirmed. */
  | { kind: "recovery-codes"; recoveryCodes: readonly string[] };

/**
 * Actions the host turns off on their own, e.g. after a `429` until
 * `Retry-After`: `submit` is the current step's main action.
 */
export type LoginAction = "submit" | "resend";

/** An authenticator code (six digits) or a recovery code, as entered. */
export type MfaSubmission = { code: string } | { recoveryCode: string };

export interface LoginScreenLabels {
  title: (productName: string) => string;
  continueWith: (methodLabel: string) => string;
  divider: string;
  email: string;
  emailSubmit: string;
  /** Opens the email-code form when a login connector enforces SSO. */
  breakGlass: string;
  emailCodeTitle: string;
  /** Must not say whether the address exists. */
  emailCodeSent: (email: string) => string;
  emailCode: string;
  verify: string;
  attemptsRemaining: (count: number) => string;
  resend: string;
  resendIn: (seconds: number) => string;
  resendExhausted: string;
  /** Announced to screen readers when the cooldown ends. */
  resendAvailable: string;
  restart: string;
  mfaTitle: string;
  mfaDescription: string;
  authenticatorCode: string;
  useRecoveryCode: string;
  recoveryCode: string;
  recoveryCodeDescription: string;
  useAuthenticatorCode: string;
  enrollTitle: string;
  enrollDescription: string;
  appName: string;
  appNameDescription: string;
  enrollSubmit: string;
  scanDescription: string;
  qrCode: string;
  manualKey: string;
  copyKey: string;
  copied: string;
  copyFailed: string;
  recoveryCodesTitle: string;
  recoveryCodesDescription: string;
  recoveryCodesList: string;
  copyRecoveryCodes: string;
  downloadRecoveryCodes: string;
  recoveryCodesFileName: string;
  recoveryCodesSaved: string;
  continue: string;
}

const en: LoginScreenLabels = {
  title: (productName) => `Sign in to ${productName}`,
  continueWith: (methodLabel) => `Continue with ${methodLabel}`,
  divider: "or",
  email: "Email",
  emailSubmit: "Continue with email",
  breakGlass: "Sign in with an emergency account",
  emailCodeTitle: "Check your email",
  emailCodeSent: (email) => `If ${email} can sign in here, we have sent it a 6-digit code.`,
  emailCode: "Code from the email",
  verify: "Verify",
  attemptsRemaining: (count) => (count === 1 ? "1 attempt left" : `${count} attempts left`),
  resend: "Send a new code",
  resendIn: (seconds) => `Send a new code in ${seconds} s`,
  resendAvailable: "You can send a new code now.",
  resendExhausted: "No more codes can be sent for this sign-in. Use another address to start again.",
  restart: "Use another address",
  mfaTitle: "Two-factor authentication",
  mfaDescription: "Enter the 6-digit code from your authenticator app.",
  authenticatorCode: "Authenticator code",
  useRecoveryCode: "Use a recovery code instead",
  recoveryCode: "Recovery code",
  recoveryCodeDescription: "One of the codes you saved when you set up the app, like ABCDE-FGHIJ.",
  useAuthenticatorCode: "Use the authenticator app instead",
  enrollTitle: "Set up an authenticator app",
  enrollDescription: "Your account needs a second factor. Name the app so you can recognise it later.",
  appName: "Name of the app",
  appNameDescription: "For example “Phone” or “Work laptop”.",
  enrollSubmit: "Continue",
  scanDescription: "Scan the QR code with your authenticator app, then enter the code it shows.",
  qrCode: "QR code for your authenticator app",
  manualKey: "Or enter this key in the app",
  copyKey: "Copy key",
  copied: "Copied",
  copyFailed: "Could not copy. Select the text and copy it yourself.",
  recoveryCodesTitle: "Save your recovery codes",
  recoveryCodesDescription:
    "Each code signs you in once if you lose your authenticator app. They are shown only now.",
  recoveryCodesList: "Recovery codes",
  copyRecoveryCodes: "Copy codes",
  downloadRecoveryCodes: "Download",
  recoveryCodesFileName: "recovery-codes.txt",
  recoveryCodesSaved: "I have saved these codes",
  continue: "Continue",
};

const de: LoginScreenLabels = {
  title: (productName) => `Bei ${productName} anmelden`,
  continueWith: (methodLabel) => `Weiter mit ${methodLabel}`,
  divider: "oder",
  email: "E-Mail",
  emailSubmit: "Weiter mit E-Mail",
  breakGlass: "Mit einem Notfallkonto anmelden",
  emailCodeTitle: "Prüfen Sie Ihre E-Mails",
  emailCodeSent: (email) =>
    `Wenn sich ${email} hier anmelden kann, haben wir einen 6-stelligen Code an diese Adresse gesendet.`,
  emailCode: "Code aus der E-Mail",
  verify: "Bestätigen",
  attemptsRemaining: (count) => (count === 1 ? "Noch 1 Versuch" : `Noch ${count} Versuche`),
  resend: "Neuen Code senden",
  resendIn: (seconds) => `Neuen Code senden in ${seconds} s`,
  resendAvailable: "Sie können jetzt einen neuen Code senden.",
  resendExhausted:
    "Für diese Anmeldung können keine weiteren Codes gesendet werden. Beginnen Sie mit einer anderen Adresse neu.",
  restart: "Andere Adresse verwenden",
  mfaTitle: "Zwei-Faktor-Authentifizierung",
  mfaDescription: "Geben Sie den 6-stelligen Code aus Ihrer Authenticator-App ein.",
  authenticatorCode: "Authenticator-Code",
  useRecoveryCode: "Stattdessen einen Wiederherstellungscode verwenden",
  recoveryCode: "Wiederherstellungscode",
  recoveryCodeDescription:
    "Einer der Codes, die Sie beim Einrichten der App gespeichert haben, etwa ABCDE-FGHIJ.",
  useAuthenticatorCode: "Stattdessen die Authenticator-App verwenden",
  enrollTitle: "Authenticator-App einrichten",
  enrollDescription:
    "Ihr Konto braucht einen zweiten Faktor. Geben Sie der App einen Namen, damit Sie sie später wiedererkennen.",
  appName: "Name der App",
  appNameDescription: "Zum Beispiel „Smartphone“ oder „Arbeitslaptop“.",
  enrollSubmit: "Weiter",
  scanDescription:
    "Scannen Sie den QR-Code mit Ihrer Authenticator-App und geben Sie den angezeigten Code ein.",
  qrCode: "QR-Code für Ihre Authenticator-App",
  manualKey: "Oder geben Sie diesen Schlüssel in der App ein",
  copyKey: "Schlüssel kopieren",
  copied: "Kopiert",
  copyFailed: "Kopieren nicht möglich. Markieren und kopieren Sie den Text selbst.",
  recoveryCodesTitle: "Wiederherstellungscodes speichern",
  recoveryCodesDescription:
    "Jeder Code meldet Sie einmal an, falls Sie Ihre Authenticator-App verlieren. Sie werden nur jetzt angezeigt.",
  recoveryCodesList: "Wiederherstellungscodes",
  copyRecoveryCodes: "Codes kopieren",
  downloadRecoveryCodes: "Herunterladen",
  recoveryCodesFileName: "wiederherstellungscodes.txt",
  recoveryCodesSaved: "Ich habe diese Codes gespeichert",
  continue: "Weiter",
};

/** Built-in translations; pass one as `labels`, or override single texts. */
export const loginScreenLabels: Readonly<Record<"en" | "de", LoginScreenLabels>> = { en, de };

export interface LoginScreenProps {
  /** Shown in the title, e.g. "Fundus". */
  productName: string;
  /** Sign-in methods offered on this host. */
  methods: readonly IAuthMethod[];
  /** The current step, mapped from the sign-in's status. Defaults to `email`. */
  step?: LoginStep;
  onSsoSignIn?: (method: ISsoMethod) => void | Promise<void>;
  onEmailSubmit?: (email: string) => void | Promise<void>;
  onEmailCodeSubmit?: (code: string) => void | Promise<void>;
  onResendCode?: () => void | Promise<void>;
  /** Called with the name of the authenticator app; answer with its `otpauthUri`. */
  onMfaEnroll?: (name: string) => void | Promise<void>;
  onMfaSubmit?: (submission: MfaSubmission) => void | Promise<void>;
  /** The user confirmed the recovery codes; continue to the return target. */
  onRecoveryCodesSaved?: () => void | Promise<void>;
  /** "Use another address": drop the sign-in and show `email` again. */
  onRestart?: () => void | Promise<void>;
  error?: string | undefined;
  /** Disables the form while a request is in progress. */
  pending?: boolean;
  /** Turns off single actions while the rest stays usable (rate limits). */
  disabledActions?: readonly LoginAction[];
  /** Product or customer logo. */
  logo?: ReactNode;
  /** Icons for SSO buttons, by method id. */
  methodIcons?: Readonly<Record<string, ReactNode>>;
  footer?: ReactNode;
  /** Translations; English by default. See `loginScreenLabels`. */
  labels?: Partial<LoginScreenLabels>;
}

const sixDigits = /^\d{6}$/;

/** Keeps the digits of what was typed or pasted, at most six. */
function digitsOnly(value: string): string {
  return value.replaceAll(/\D/g, "").slice(0, 6);
}

/** The base32 secret of an `otpauth://` URI, grouped for reading, or `undefined`. */
function manualKeyOf(otpauthUri: string): string | undefined {
  try {
    const secret = new URL(otpauthUri).searchParams.get("secret");
    return secret ? (secret.match(/.{1,4}/g) ?? []).join(" ") : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Seconds until `timestamp`, re-rendered every second; `null` for `null`.
 * Key the calling component by `timestamp`, so a new target starts afresh.
 */
function useSecondsUntil(timestamp: string | null): number | null {
  const parsed = timestamp === null ? Number.NaN : Date.parse(timestamp);
  // An unreadable timestamp counts as "no resend left", never as "available".
  const target = Number.isFinite(parsed) ? parsed : null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (target === null || now >= target) return;
    // Reads the clock when the timeout fires, so a deadline that passed meanwhile is not missed.
    const timeout = setTimeout(() => setNow(Date.now()), Math.min(1000, Math.max(0, target - Date.now())));
    return () => clearTimeout(timeout);
  }, [target, now]);
  return target === null ? null : Math.max(0, Math.ceil((target - now) / 1000));
}

interface StepProps {
  labels: LoginScreenLabels;
  pending: boolean;
  blocked: (action: LoginAction) => boolean;
}

/** Props of the screen handed down to a step, possibly `undefined`. */
type Passed<K extends keyof LoginScreenProps> = { [P in K]?: LoginScreenProps[P] | undefined };

/**
 * The one sign-in screen of the Fundus Stack (ADR 0014): email, the 6-digit
 * email code, then MFA or its enrolment and the recovery codes. Controlled
 * and presentational: the host calls the platform's sign-in API and passes
 * the current `step`. Secrets are rendered from props only and never stored.
 */
export function LoginScreen({
  productName,
  methods,
  step = { kind: "email" },
  onSsoSignIn,
  onEmailSubmit,
  onEmailCodeSubmit,
  onResendCode,
  onMfaEnroll,
  onMfaSubmit,
  onRecoveryCodesSaved,
  onRestart,
  error,
  pending = false,
  disabledActions = [],
  logo,
  methodIcons,
  footer,
  labels: labelOverrides,
}: LoginScreenProps): JSX.Element {
  const labels = { ...en, ...labelOverrides };
  const body = useRef<HTMLDivElement>(null);
  const phase = step.kind === "mfa-enrollment" ? `${step.kind}:${Boolean(step.otpauthUri)}` : step.kind;
  const previousPhase = useRef(phase);

  // Moves focus into a new step, so keyboard and screen reader users follow it.
  // A disabled target (while `pending`) is retried once the form is enabled again.
  useEffect(() => {
    if (pending || previousPhase.current === phase || !body.current) return;
    const target =
      body.current.querySelector<HTMLElement>("[data-autofocus]") ??
      body.current.querySelector<HTMLElement>("input, button");
    target?.focus();
    if (!target || document.activeElement === target) previousPhase.current = phase;
  }, [phase, pending]);

  const stepProps = { labels, pending, blocked: (action: LoginAction) => disabledActions.includes(action) };
  let title: string;
  let description: string | undefined;
  let content: ReactNode;
  switch (step.kind) {
    case "email":
      title = labels.title(productName);
      content = (
        <EmailStep
          {...stepProps}
          methods={methods}
          methodIcons={methodIcons}
          onSsoSignIn={onSsoSignIn}
          onEmailSubmit={onEmailSubmit}
        />
      );
      break;
    case "email-code":
      title = labels.emailCodeTitle;
      description = labels.emailCodeSent(step.email);
      content = (
        <EmailCodeStep
          {...stepProps}
          step={step}
          showAttempts={Boolean(error)}
          onEmailCodeSubmit={onEmailCodeSubmit}
          onResendCode={onResendCode}
        />
      );
      break;
    case "mfa":
      title = labels.mfaTitle;
      content = <MfaStep {...stepProps} onMfaSubmit={onMfaSubmit} />;
      break;
    case "mfa-enrollment":
      title = labels.enrollTitle;
      description = step.otpauthUri ? labels.scanDescription : labels.enrollDescription;
      content = step.otpauthUri ? (
        <MfaScanStep {...stepProps} otpauthUri={step.otpauthUri} onMfaSubmit={onMfaSubmit} />
      ) : (
        <MfaNameStep {...stepProps} onMfaEnroll={onMfaEnroll} />
      );
      break;
    case "recovery-codes":
      title = labels.recoveryCodesTitle;
      description = labels.recoveryCodesDescription;
      content = (
        <RecoveryCodesStep
          {...stepProps}
          recoveryCodes={step.recoveryCodes}
          onRecoveryCodesSaved={onRecoveryCodesSaved}
        />
      );
      break;
  }
  const canRestart = step.kind === "email-code" || step.kind === "mfa" || step.kind === "mfa-enrollment";

  return (
    <AuthLayout
      data-fundus="login"
      data-step={step.kind}
      title={title}
      description={description}
      logo={logo}
      footer={footer}
    >
      <div ref={body} className="flex flex-col gap-4">
        {error && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        {content}
        {canRestart && (
          <Button
            variant="ghost"
            className="self-center"
            disabled={pending}
            onClick={() => void onRestart?.()}
          >
            {labels.restart}
          </Button>
        )}
      </div>
    </AuthLayout>
  );
}

function EmailStep({
  labels,
  pending,
  blocked,
  methods,
  methodIcons,
  onSsoSignIn,
  onEmailSubmit,
}: StepProps & Pick<LoginScreenProps, "methods"> & Passed<"methodIcons" | "onSsoSignIn" | "onEmailSubmit">) {
  const [email, setEmail] = useState("");
  const sso = ssoMethods(methods);
  const emailCode = emailCodeMethod(methods);
  // With SSO enforced the code form is for emergency accounts only, behind an extra click.
  const [breakGlassOpen, setBreakGlassOpen] = useState(false);
  const behindBreakGlass = Boolean(emailCode?.isBreakGlassOnly) && sso.length > 0 && !breakGlassOpen;
  const emailInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (breakGlassOpen) emailInput.current?.focus();
  }, [breakGlassOpen]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || blocked("submit") || email.trim() === "") return;
    void onEmailSubmit?.(email.trim());
  };

  return (
    <>
      {sso.length > 0 && (
        <div className="flex flex-col gap-2">
          {sso.map((method) => (
            <Button
              key={method.id}
              size="lg"
              className="w-full"
              disabled={pending}
              onClick={() => void onSsoSignIn?.(method)}
            >
              {methodIcons?.[method.id]}
              {labels.continueWith(method.label)}
            </Button>
          ))}
        </div>
      )}

      {emailCode && behindBreakGlass && (
        <Button
          variant="ghost"
          className="self-center"
          disabled={pending}
          onClick={() => setBreakGlassOpen(true)}
        >
          {labels.breakGlass}
        </Button>
      )}

      {emailCode && !behindBreakGlass && (
        <>
          {sso.length > 0 && <Separator label={labels.divider} />}
          <form onSubmit={submit} className="flex flex-col gap-3">
            <Field label={labels.email}>
              <Input
                ref={emailInput}
                type="email"
                name="email"
                autoComplete="username"
                required
                size="lg"
                disabled={pending}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                data-autofocus
              />
            </Field>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="mt-1 w-full"
              disabled={email.trim() === "" || blocked("submit")}
              loading={pending}
            >
              {labels.emailSubmit}
            </Button>
          </form>
        </>
      )}
    </>
  );
}

function CodeInput({
  label,
  description,
  value,
  onChange,
  pending,
}: {
  label: string;
  description?: string | undefined;
  value: string;
  onChange: (value: string) => void;
  pending: boolean;
}) {
  return (
    <Field label={label} description={description}>
      <Input
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        required
        size="lg"
        inputClassName="font-mono tracking-[0.3em]"
        disabled={pending}
        value={value}
        onChange={(event) => onChange(digitsOnly(event.target.value))}
        data-autofocus
      />
    </Field>
  );
}

function EmailCodeStep({
  labels,
  pending,
  blocked,
  step,
  showAttempts,
  onEmailCodeSubmit,
  onResendCode,
}: StepProps & {
  step: Extract<LoginStep, { kind: "email-code" }>;
  showAttempts: boolean;
} & Passed<"onEmailCodeSubmit" | "onResendCode">) {
  const [code, setCode] = useState("");
  // A confirmed resend (a new `resendAvailableAt`) invalidates the old code; retrying it would cost an attempt.
  const [codeFor, setCodeFor] = useState(step.resendAvailableAt);
  if (codeFor !== step.resendAvailableAt) {
    setCodeFor(step.resendAvailableAt);
    setCode("");
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pending && !blocked("submit") && sixDigits.test(code)) void onEmailCodeSubmit?.(code);
  };

  return (
    <>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <CodeInput
          label={labels.emailCode}
          description={
            showAttempts && step.attemptsRemaining !== undefined
              ? labels.attemptsRemaining(step.attemptsRemaining)
              : undefined
          }
          value={code}
          onChange={setCode}
          pending={pending}
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="mt-1 w-full"
          disabled={!sixDigits.test(code) || blocked("submit")}
          loading={pending}
        >
          {labels.verify}
        </Button>
      </form>
      <ResendButton
        key={step.resendAvailableAt}
        labels={labels}
        pending={pending}
        blocked={blocked}
        resendAvailableAt={step.resendAvailableAt}
        onResendCode={onResendCode}
      />
    </>
  );
}

function ResendButton({
  labels,
  pending,
  blocked,
  resendAvailableAt,
  onResendCode,
}: StepProps & { resendAvailableAt: string | null } & Passed<"onResendCode">) {
  const resendIn = useSecondsUntil(resendAvailableAt);
  const [coolingDown] = useState(resendIn !== null && resendIn > 0);
  const available = !pending && !blocked("resend") && resendIn === 0;
  return (
    <>
      <Button className="w-full" disabled={!available} onClick={() => void onResendCode?.()}>
        {resendIn ? labels.resendIn(resendIn) : labels.resend}
      </Button>
      {resendIn === null && <p className="text-center text-sm text-fg-muted">{labels.resendExhausted}</p>}
      <output aria-live="polite" className="sr-only">
        {coolingDown && available ? labels.resendAvailable : ""}
      </output>
    </>
  );
}

function MfaStep({ labels, pending, blocked, onMfaSubmit }: StepProps & Passed<"onMfaSubmit">) {
  const [mode, setMode] = useState<"code" | "recovery">("code");
  const [code, setCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const switched = useRef(false);

  useEffect(() => {
    if (!switched.current) return;
    form.current
      ?.querySelector<HTMLInputElement>(mode === "code" ? "input[name=code]" : "input[name=recovery-code]")
      ?.focus();
  }, [mode]);

  const valid = mode === "code" ? sixDigits.test(code) : recoveryCode.trim() !== "";
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || blocked("submit") || !valid) return;
    // The API normalises recovery codes (case, dash); the screen passes them as entered.
    void onMfaSubmit?.(mode === "code" ? { code } : { recoveryCode: recoveryCode.trim() });
  };
  const switchMode = () => {
    switched.current = true;
    setMode(mode === "code" ? "recovery" : "code");
  };

  return (
    <>
      <form ref={form} onSubmit={submit} className="flex flex-col gap-3">
        {mode === "code" ? (
          <CodeInput
            label={labels.authenticatorCode}
            description={labels.mfaDescription}
            value={code}
            onChange={setCode}
            pending={pending}
          />
        ) : (
          <Field label={labels.recoveryCode} description={labels.recoveryCodeDescription}>
            <Input
              name="recovery-code"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={64}
              required
              size="lg"
              inputClassName="font-mono"
              disabled={pending}
              value={recoveryCode}
              onChange={(event) => setRecoveryCode(event.target.value)}
              data-autofocus
            />
          </Field>
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="mt-1 w-full"
          disabled={!valid || blocked("submit")}
          loading={pending}
        >
          {labels.verify}
        </Button>
      </form>
      <Button variant="ghost" className="self-center" disabled={pending} onClick={switchMode}>
        {mode === "code" ? labels.useRecoveryCode : labels.useAuthenticatorCode}
      </Button>
    </>
  );
}

function MfaNameStep({ labels, pending, blocked, onMfaEnroll }: StepProps & Passed<"onMfaEnroll">) {
  const [name, setName] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pending && !blocked("submit") && name.trim() !== "") void onMfaEnroll?.(name.trim());
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <Field label={labels.appName} description={labels.appNameDescription}>
        <Input
          name="mfa-name"
          autoComplete="off"
          maxLength={120}
          required
          size="lg"
          disabled={pending}
          value={name}
          onChange={(event) => setName(event.target.value)}
          data-autofocus
        />
      </Field>
      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="mt-1 w-full"
        disabled={name.trim() === "" || blocked("submit")}
        loading={pending}
      >
        {labels.enrollSubmit}
      </Button>
    </form>
  );
}

function MfaScanStep({
  labels,
  pending,
  blocked,
  otpauthUri,
  onMfaSubmit,
}: StepProps & { otpauthUri: string } & Passed<"onMfaSubmit">) {
  const [code, setCode] = useState("");
  const manualKey = manualKeyOf(otpauthUri);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pending && !blocked("submit") && sixDigits.test(code)) void onMfaSubmit?.({ code });
  };

  return (
    <>
      <QrCode value={otpauthUri} label={labels.qrCode} className="self-center" />
      {manualKey && (
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-sm text-fg-muted">{labels.manualKey}</p>
          <div className="flex items-center gap-1">
            <code className="font-mono text-base break-all text-fg">{manualKey}</code>
            <CopyButton
              value={manualKey.replaceAll(" ", "")}
              label={labels.copyKey}
              copiedLabel={labels.copied}
              failedLabel={labels.copyFailed}
            />
          </div>
        </div>
      )}
      <form onSubmit={submit} className="flex flex-col gap-3">
        <CodeInput label={labels.authenticatorCode} value={code} onChange={setCode} pending={pending} />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="mt-1 w-full"
          disabled={!sixDigits.test(code) || blocked("submit")}
          loading={pending}
        >
          {labels.verify}
        </Button>
      </form>
    </>
  );
}

function RecoveryCodesStep({
  labels,
  pending,
  blocked,
  recoveryCodes,
  onRecoveryCodesSaved,
}: StepProps & { recoveryCodes: readonly string[] } & Passed<"onRecoveryCodesSaved">) {
  const [saved, setSaved] = useState(false);
  const text = `${recoveryCodes.join("\n")}\n`;

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = labels.recoveryCodesFileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <ol
        aria-label={labels.recoveryCodesList}
        tabIndex={-1}
        data-autofocus
        className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-md border border-border bg-surface-sunken p-4 text-center font-mono text-base text-fg"
      >
        {recoveryCodes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ol>
      <div className="flex items-center justify-center gap-2">
        <Button size="sm" onClick={download} disabled={pending}>
          <Download aria-hidden="true" />
          {labels.downloadRecoveryCodes}
        </Button>
        <CopyButton
          value={text}
          label={labels.copyRecoveryCodes}
          copiedLabel={labels.copied}
          failedLabel={labels.copyFailed}
          disabled={pending}
        />
      </div>
      <Field label={labels.recoveryCodesSaved} orientation="horizontal">
        <Checkbox
          checked={saved}
          disabled={pending}
          onCheckedChange={(checked) => setSaved(checked === true)}
        />
      </Field>
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        disabled={!saved || blocked("submit")}
        loading={pending}
        onClick={() => void onRecoveryCodesSaved?.()}
      >
        {labels.continue}
      </Button>
    </>
  );
}
