import type { IAuthMethod } from "../interfaces/IAuthMethod.ts";
import type { ISsoMethod } from "../interfaces/ISsoMethod.ts";

/**
 * The single sign-on methods of a list, in its order.
 *
 * @param methods The sign-in methods of the host.
 * @returns The `oidc` entries.
 */
export function ssoMethods(methods: readonly IAuthMethod[]): ISsoMethod[] {
  return methods.filter((method): method is ISsoMethod => method.type === "oidc");
}
