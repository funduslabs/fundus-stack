import type { IAuthMethod } from "@fundusstack/ui";

/**
 * The sign-in methods of a tenant origin. Login connectors (SSO) are not
 * part of the open-source platform yet, so it is the email code only
 * (ADR 0014 §1).
 */
export const SIGN_IN_METHODS: readonly IAuthMethod[] = [{ type: "email-code" }] as const;
