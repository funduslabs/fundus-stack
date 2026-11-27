/**
 * Login methods a product offers. The same description drives the backend
 * (which flows to accept) and the shared login screen in `@fundusstack/ui`
 * (which buttons and fields to render), so both always agree.
 */
export type AuthMethod =
  | { type: "password" }
  | { type: "magic-link" }
  | { type: "oidc"; id: string; label: string; issuer?: string }
  | { type: "saml"; id: string; label: string };

export type SsoMethod = Extract<AuthMethod, { type: "oidc" | "saml" }>;

export function isSsoMethod(method: AuthMethod): method is SsoMethod {
  return method.type === "oidc" || method.type === "saml";
}

export function ssoMethods(methods: readonly AuthMethod[]): SsoMethod[] {
  return methods.filter(isSsoMethod);
}

export function hasPasswordLogin(methods: readonly AuthMethod[]): boolean {
  return methods.some((method) => method.type === "password");
}
