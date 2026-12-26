import type { IAuthMethod } from "@fundusstack/module-sdk/components";

/**
 * The sign-in methods when the platform cannot say which it offers: the
 * email code, which the platform refuses on its own where it is not allowed.
 */
export const SIGN_IN_METHODS: readonly IAuthMethod[] = [{ type: "email-code" }] as const;
