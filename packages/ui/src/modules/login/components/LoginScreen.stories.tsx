import type { Meta, StoryObj } from "@storybook/react-vite";
import { Building2, KeyRound } from "lucide-react";
import { Link } from "../../../components/Link.tsx";
import { type ComponentProps, useState } from "react";
import { LoginScreen } from "./LoginScreen.tsx";

function Logo() {
  return (
    <div className="flex items-center gap-2 font-display text-lg font-medium tracking-display text-fg">
      <span className="grid size-8 place-items-center rounded-md bg-primary font-display text-on-primary">
        F
      </span>
      Fundus
    </div>
  );
}

const inSeconds = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString();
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
type Story = StoryObj<typeof meta>;

export const SsoAndEmailCode: Story = {};

export const EmailCodeOnly: Story = { args: { methods: [{ type: "email-code" }] } };

export const SsoOnly: Story = {
  args: {
    methods: [
      { type: "oidc", id: "entra", label: "Microsoft Entra ID" },
      { type: "oidc", id: "okta", label: "Okta" },
    ],
  },
};

/** A login connector enforces SSO: the code form is behind the emergency entry. */
export const SsoEnforced: Story = {
  args: {
    methods: [
      { type: "oidc", id: "entra", label: "Microsoft Entra ID" },
      { type: "email-code", isBreakGlassOnly: true },
    ],
  },
};

export const SignInExpired: Story = {
  args: { error: "The sign-in expired. Enter your email to get a new code." },
};

export const Pending: Story = { args: { isPending: true } };

export const EmailCode: Story = {
  args: { step: { kind: "email-code", email: "ada@example.com", resendAvailableAt: inSeconds(-1) } },
};

/** Starts the cooldown when the story mounts, not when the module loads. */
function CoolingDown(props: ComponentProps<typeof LoginScreen>) {
  const [resendAvailableAt] = useState(() => inSeconds(45));
  return (
    <LoginScreen {...props} step={{ kind: "email-code", email: "ada@example.com", resendAvailableAt }} />
  );
}

export const EmailCodeCoolingDown: Story = { render: (args) => <CoolingDown {...args} /> };

export const EmailCodeResendExhausted: Story = {
  args: { step: { kind: "email-code", email: "ada@example.com", resendAvailableAt: null } },
};

export const EmailCodeWrong: Story = {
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

export const Mfa: Story = { args: { step: { kind: "mfa" } } };

export const MfaWrongCode: Story = {
  args: { step: { kind: "mfa" }, error: "This code is not correct. Wait for the next code and try again." },
};

/** A `429` on verify: only the submit is off until `Retry-After`. */
export const MfaRateLimited: Story = {
  args: {
    step: { kind: "mfa" },
    disabledActions: ["submit"],
    error: "Too many attempts. Try again in a minute.",
  },
};

export const MfaEnrollmentName: Story = { args: { step: { kind: "mfa-enrollment" } } };

export const MfaEnrollmentScan: Story = {
  args: { step: { kind: "mfa-enrollment", otpauthUri: OTPAUTH_URI } },
};

export const RecoveryCodes: Story = {
  args: { step: { kind: "recovery-codes", recoveryCodes: RECOVERY_CODES } },
};

export const German: Story = {
  globals: { language: "de" },
  args: { footer: undefined },
};

export const GermanEmailCode: Story = {
  globals: { language: "de" },
  args: { footer: undefined },
  render: (args) => <CoolingDown {...args} />,
};

export const GermanMfaEnrollmentScan: Story = {
  globals: { language: "de" },
  args: { footer: undefined, step: { kind: "mfa-enrollment", otpauthUri: OTPAUTH_URI } },
};

export const GermanRecoveryCodes: Story = {
  globals: { language: "de" },
  args: { footer: undefined, step: { kind: "recovery-codes", recoveryCodes: RECOVERY_CODES } },
};
