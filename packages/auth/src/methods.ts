/**
 * Sign-in methods the platform offers on a host. The same description drives
 * the backend (which flows to accept) and the shared login screen in
 * `@funduslabs/ui` (which buttons and fields to render), so both always agree.
 *
 * No passwords (ADR G-0012, ADR 0014). MFA is not a method: the server decides
 * per account whether a second factor follows the email code.
 */
export type AuthMethod =
  | EmailCodeMethod
  | { type: "oidc"; id: string; label: string; issuer?: string }
  | { type: "saml"; id: string; label: string };

/**
 * A 6-digit one-time code sent to the email address. At most one per list.
 */
export interface EmailCodeMethod {
  type: "email-code";
  /**
   * A login connector enforces SSO: the screen leads with SSO and offers the
   * code form only for emergency (break-glass) accounts. A presentation hint;
   * the server enforces who may sign in with a code.
   */
  breakGlassOnly?: boolean;
}

export type SsoMethod = Extract<AuthMethod, { type: "oidc" | "saml" }>;

export function isSsoMethod(method: AuthMethod): method is SsoMethod {
  return method.type === "oidc" || method.type === "saml";
}

export function ssoMethods(methods: readonly AuthMethod[]): SsoMethod[] {
  return methods.filter(isSsoMethod);
}

/** The `email-code` entry of the list, or `undefined` if the host offers none. */
export function emailCodeMethod(methods: readonly AuthMethod[]): EmailCodeMethod | undefined {
  return methods.find((method): method is EmailCodeMethod => method.type === "email-code");
}
