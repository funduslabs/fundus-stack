import { type AuthMethod, hasPasswordLogin, type SsoMethod, ssoMethods } from "@fundusstack/auth";
import { type FormEvent, type ReactNode, useState } from "react";
import { Alert } from "../components/Alert.tsx";
import { Button } from "../components/Button.tsx";
import { Field } from "../components/Field.tsx";
import { Input } from "../components/Input.tsx";
import { Separator } from "../components/Separator.tsx";
import { AuthLayout } from "../layouts/AuthLayout.tsx";

export interface LoginScreenLabels {
  title: (productName: string) => string;
  continueWith: (methodLabel: string) => string;
  email: string;
  password: string;
  submit: string;
  divider: string;
}

const defaultLabels: LoginScreenLabels = {
  title: (productName) => `Sign in to ${productName}`,
  continueWith: (methodLabel) => `Continue with ${methodLabel}`,
  email: "Email",
  password: "Password",
  submit: "Sign in",
  divider: "or",
};

export interface LoginScreenProps {
  /** Shown in the title, e.g. "Fundus Audit". */
  productName: string;
  /** Login methods this product offers (from `@fundusstack/auth`). */
  methods: readonly AuthMethod[];
  onPasswordSignIn?: (credentials: { email: string; password: string }) => void | Promise<void>;
  onSsoSignIn?: (method: SsoMethod) => void | Promise<void>;
  error?: string | undefined;
  /** Disables the form while a sign-in is in progress. */
  pending?: boolean;
  /** Product or customer logo. */
  logo?: ReactNode;
  /** Icons for SSO buttons, by method id. */
  methodIcons?: Readonly<Record<string, ReactNode>>;
  footer?: ReactNode;
  /** Translations; English by default. */
  labels?: Partial<LoginScreenLabels>;
}

/**
 * The one login screen of the Fundus Stack. Products configure it instead of
 * building their own; the same `AuthMethod` list drives backend and UI.
 */
export function LoginScreen({
  productName,
  methods,
  onPasswordSignIn,
  onSsoSignIn,
  error,
  pending = false,
  logo,
  methodIcons,
  footer,
  labels: labelOverrides,
}: LoginScreenProps) {
  const labels = { ...defaultLabels, ...labelOverrides };
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const sso = ssoMethods(methods);
  const showPasswordForm = hasPasswordLogin(methods);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onPasswordSignIn?.({ email, password });
  };

  return (
    <AuthLayout data-fundus="login" title={labels.title(productName)} logo={logo} footer={footer}>
      <div className="flex flex-col gap-4">
        {error && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}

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

        {sso.length > 0 && showPasswordForm && <Separator label={labels.divider} />}

        {showPasswordForm && (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <Field label={labels.email}>
              <Input
                type="email"
                name="email"
                autoComplete="username"
                required
                size="lg"
                disabled={pending}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field label={labels.password}>
              <Input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                size="lg"
                disabled={pending}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            <Button type="submit" variant="primary" size="lg" className="mt-1 w-full" loading={pending}>
              {labels.submit}
            </Button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
