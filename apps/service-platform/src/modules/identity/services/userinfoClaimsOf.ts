import type { IUserinfoClaims } from "../interfaces/IUserinfoClaims.ts";
import type { IUserinfoClaimsOfArgs } from "../interfaces/IUserinfoClaimsOfArgs.ts";

/**
 * The identity claims of a user that granted scopes cover (OIDC Core
 * §5.4), without `sub` and `tenantId`: `email` and `email_verified` for
 * `email`, `name` and `locale` for `profile`.
 */
export function userinfoClaimsOf(input: IUserinfoClaimsOfArgs): Omit<IUserinfoClaims, "sub" | "tenantId"> {
  const { user, claims } = input;
  return {
    ...(claims.includes("email") ? { email: user.email, email_verified: true } : {}),
    ...(claims.includes("profile") ? { name: user.displayName } : {}),
    ...(claims.includes("profile") && user.locale !== null ? { locale: user.locale } : {}),
  };
}
