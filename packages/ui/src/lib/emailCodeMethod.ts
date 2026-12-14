import type { IAuthMethod } from "../interfaces/IAuthMethod.ts";
import type { IEmailCodeMethod } from "../interfaces/IEmailCodeMethod.ts";

/**
 * The email code method of a list.
 *
 * @param methods The sign-in methods of the host.
 * @returns The `email-code` entry, or `undefined` if the host offers none.
 */
export function emailCodeMethod(methods: readonly IAuthMethod[]): IEmailCodeMethod | undefined {
  return methods.find((method): method is IEmailCodeMethod => method.type === "email-code");
}
