import type { IEmailCodeMethod } from "./IEmailCodeMethod.ts";
import type { ISsoMethod } from "./ISsoMethod.ts";

/**
 * A sign-in method the platform offers on a host: the email code or single
 * sign-on with OIDC. The `LoginScreen` renders a button or field per method.
 * No passwords; MFA is not a method but a step the server decides per account.
 */
export type IAuthMethod = IEmailCodeMethod | ISsoMethod;
