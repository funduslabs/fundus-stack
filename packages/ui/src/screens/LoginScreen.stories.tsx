import type { Meta, StoryObj } from "@storybook/react-vite";
import { Building2, KeyRound } from "lucide-react";
import { Link } from "../components/Link.tsx";
import { LoginScreen } from "./LoginScreen.tsx";

function Logo() {
  return (
    <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-fg">
      <span className="grid size-8 place-items-center rounded-lg bg-accent bg-linear-to-b from-white/20 to-white/0 text-on-accent shadow-accent">
        F
      </span>
      Fundus
    </div>
  );
}

const meta = {
  title: "Screens/LoginScreen",
  component: LoginScreen,
  parameters: { layout: "fullscreen" },
  args: {
    productName: "Fundus MCP Gateway",
    logo: <Logo />,
    methods: [{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "password" }],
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
} satisfies Meta<typeof LoginScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SsoAndPassword: Story = {};

export const SsoOnly: Story = {
  args: {
    methods: [
      { type: "oidc", id: "entra", label: "Microsoft Entra ID" },
      { type: "saml", id: "okta", label: "Okta" },
    ],
  },
};

export const PasswordOnly: Story = { args: { methods: [{ type: "password" }] } };

export const WithError: Story = { args: { error: "Email or password is incorrect." } };

export const Pending: Story = { args: { pending: true } };

export const German: Story = {
  args: {
    labels: {
      title: (product) => `Bei ${product} anmelden`,
      continueWith: (method) => `Weiter mit ${method}`,
      email: "E-Mail",
      password: "Passwort",
      submit: "Anmelden",
      divider: "oder",
    },
    footer: undefined,
  },
};
