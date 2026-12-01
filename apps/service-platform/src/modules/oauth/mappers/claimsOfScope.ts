import { identityClaims } from "./identityClaims.ts";

/** Every scope value the authorization server accepts. */
const ACCEPTED_SCOPES: readonly string[] = [...identityClaims, "offline_access"];

/**
 * The identity claims a space-separated `scope` asks for, in canonical
 * order; `undefined` when it contains any other value (`invalid_scope`).
 */
export function claimsOfScope(scope: string | undefined): readonly string[] | undefined {
  const values = (scope ?? "").split(" ").filter((value) => value !== "");
  if (values.some((value) => !ACCEPTED_SCOPES.includes(value))) return undefined;
  return identityClaims.filter((claim) => values.includes(claim));
}
