import type { Meta, StoryObj } from "@storybook/react-vite";
import { Building2, KeyRound } from "lucide-react";
import { type ComponentProps, type JSX, useState } from "react";
import { fn } from "storybook/test";
import { Link } from "../../components/components/Link.tsx";
import { LoginScreen } from "./LoginScreen.tsx";

function Logo(): JSX.Element {
  return (
    <div className="flex items-center gap-2 font-display text-lg font-medium tracking-display text-fg">
      <span className="grid size-8 place-items-center rounded-md bg-primary font-display text-on-primary">
        F
      </span>
      Fundus
    </div>
  );
}

const inSeconds = (seconds: number): string => new Date(Date.now() + seconds * 1000).toISOString();
const OTPAUTH_URI =
  "otpauth://totp/Fundus:ada%40example.com?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=Fundus&algorithm=SHA1&digits=6&period=30";
const RECOVERY_CODES = [
  "7KQ2M-XPA9D",
  "R4TZW-HN8CE",
  "B6VJ3-LQ2YF",
  "M9PXD-T5KRA",
  "W2HCN-8EVJQ",
  "Z3QLA-6YDPM",
  "C8RTF-K4WNB",
  "J5MXE-P7HZT",
  "N2DKV-Q9CLA",
  "F6YBW-R3MXJ",
] as const;

const meta: Meta<typeof LoginScreen> = {
  title: "Screens/LoginScreen",
  component: LoginScreen,
  parameters: { layout: "fullscreen" },
  args: {
    productName: "Fundus",
    logo: <Logo />,
    methods: [{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "email-code" }],
    methodIcons: { entra: <Building2 />, okta: <KeyRound /> },
    onSsoSignIn: fn(),
    onEmailSubmit: fn(),
    onEmailCodeSubmit: fn(),
    onResendCode: fn(),
    onMfaEnroll: fn(),
    onMfaSubmit: fn(),
    onRecoveryCodesSaved: fn(),
    onRestart: fn(),
    footer: (
      <>
        By signing in you accept the{" "}
        <Link variant="inline" href="#terms">
          terms of use
        </Link>
        .
      </>
    ),
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const SsoAndEmailCode: IStory = {};

export const EmailCodeOnly: IStory = { args: { methods: [{ type: "email-code" }] } };

/** Only an emergency account may use the code: without SSO buttons, its form shows at once. */
export const BreakGlassOnly: IStory = {
  args: { methods: [{ type: "email-code", isBreakGlassOnly: true }] },
};

export const SsoOnly: IStory = {
  args: {
    methods: [
      { type: "oidc", id: "entra", label: "Microsoft Entra ID" },
      { type: "oidc", id: "okta", label: "Okta" },
    ],
  },
};

/** A login connector enforces SSO: the code form is behind the emergency entry. */
export const SsoEnforced: IStory = {
  args: {
    methods: [
      { type: "oidc", id: "entra", label: "Microsoft Entra ID" },
      { type: "email-code", isBreakGlassOnly: true },
    ],
  },
};

export const SignInExpired: IStory = {
  args: { error: "The sign-in expired. Enter your email to get a new code." },
};

export const Pending: IStory = { args: { isPending: true } };

export const EmailCode: IStory = {
  args: { step: { kind: "email-code", email: "ada@example.com", resendAvailableAt: inSeconds(-1) } },
};

/** Starts the cooldown when the story mounts, not when the module loads. */
function CoolingDown(props: ComponentProps<typeof LoginScreen>): JSX.Element {
  const [resendAvailableAt] = useState(() => inSeconds(45));
  return (
    <LoginScreen {...props} step={{ kind: "email-code", email: "ada@example.com", resendAvailableAt }} />
  );
}

export const EmailCodeCoolingDown: IStory = { render: (args) => <CoolingDown {...args} /> };

export const EmailCodeResendExhausted: IStory = {
  args: { step: { kind: "email-code", email: "ada@example.com", resendAvailableAt: null } },
};

/** A `429` on resend: only the resend is off. */
export const EmailCodeResendRateLimited: IStory = {
  args: { ...EmailCode.args, disabledActions: ["resend"] },
};

/** A `429` on verify: only the submit is off. */
export const EmailCodeSubmitRateLimited: IStory = {
  args: { ...EmailCode.args, disabledActions: ["submit"] },
};

/** The resend time was not readable, so the resend stays off. */
export const EmailCodeResendUnreadable: IStory = {
  args: { step: { kind: "email-code", email: "ada@example.com", resendAvailableAt: "not a date" } },
};

export const EmailCodeWrong: IStory = {
  args: {
    step: {
      kind: "email-code",
      email: "ada@example.com",
      resendAvailableAt: inSeconds(-1),
      attemptsRemaining: 3,
    },
    error: "This code is not correct.",
  },
};

export const Mfa: IStory = { args: { step: { kind: "mfa" } } };

export const MfaWrongCode: IStory = {
  args: { step: { kind: "mfa" }, error: "This code is not correct. Wait for the next code and try again." },
};

/** A `429` on verify: only the submit is off until `Retry-After`. */
export const MfaRateLimited: IStory = {
  args: {
    step: { kind: "mfa" },
    disabledActions: ["submit"],
    error: "Too many attempts. Try again in a minute.",
  },
};

export const MfaEnrollmentName: IStory = { args: { step: { kind: "mfa-enrollment" } } };

export const MfaEnrollmentScan: IStory = {
  args: { step: { kind: "mfa-enrollment", otpauthUri: OTPAUTH_URI } },
};

export const RecoveryCodes: IStory = {
  args: { step: { kind: "recovery-codes", recoveryCodes: RECOVERY_CODES } },
};

export const German: IStory = {
  globals: { language: "de" },
  args: { footer: undefined },
};

export const GermanEmailCode: IStory = {
  globals: { language: "de" },
  args: { footer: undefined },
  render: (args) => <CoolingDown {...args} />,
};

export const GermanMfaEnrollmentScan: IStory = {
  globals: { language: "de" },
  args: { footer: undefined, step: { kind: "mfa-enrollment", otpauthUri: OTPAUTH_URI } },
};

export const GermanRecoveryCodes: IStory = {
  globals: { language: "de" },
  args: { footer: undefined, step: { kind: "recovery-codes", recoveryCodes: RECOVERY_CODES } },
};
