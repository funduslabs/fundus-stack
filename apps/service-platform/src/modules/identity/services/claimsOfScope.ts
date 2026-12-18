import { identityClaims } from "./identityClaims.ts";

/**
 * The identity claims a space-separated `scope` asks for, in canonical
 * order; `undefined` when it contains any other value (`invalid_scope`).
 */
export function claimsOfScope(scope: string | undefined): readonly string[] | undefined {
  const values = (scope ?? "").split(" ").filter((value) => value !== "");
  // Every scope value the authorization server accepts.
  const accepted: readonly string[] = [...identityClaims, "offline_access"];
  if (values.some((value) => !accepted.includes(value))) return undefined;
  return identityClaims.filter((claim) => values.includes(claim));
}
