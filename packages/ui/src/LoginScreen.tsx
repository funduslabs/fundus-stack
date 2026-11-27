import { type AuthMethod, hasPasswordLogin, type SsoMethod, ssoMethods } from "@fundus/auth";
import { type FormEvent, useState } from "react";

export interface LoginScreenProps {
  /** Shown in the title, e.g. "Fundus Audit". */
  productName: string;
  /** Login methods this product offers (from `@fundus/auth`). */
  methods: readonly AuthMethod[];
  onPasswordSignIn?: (credentials: { email: string; password: string }) => void | Promise<void>;
  onSsoSignIn?: (method: SsoMethod) => void | Promise<void>;
  error?: string | undefined;
}

/**
 * The one login screen of the Fundus Stack. Products configure it instead of
 * building their own. Intentionally unstyled for now: the contract (props
 * driven by `AuthMethod`) matters, the visual design comes later.
 */
export function LoginScreen({
  productName,
  methods,
  onPasswordSignIn,
  onSsoSignIn,
  error,
}: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onPasswordSignIn?.({ email, password });
  };

  return (
    <main data-fundus="login">
      <h1>Sign in to {productName}</h1>
      {error && <p role="alert">{error}</p>}

      {ssoMethods(methods).map((method) => (
        <button key={method.id} type="button" onClick={() => void onSsoSignIn?.(method)}>
          Continue with {method.label}
        </button>
      ))}

      {hasPasswordLogin(methods) && (
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button type="submit">Sign in</button>
        </form>
      )}
    </main>
  );
}
