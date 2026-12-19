import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";

/**
 * The sort value of a user's authorisation for a sort field; `-infinity`
 * for one never used.
 */
export function authorizedApplicationSortValueOf(authorized: IAuthorizedApplication, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: authorized.application.clientName,
    authorizedAt: authorized.authorizedAt.toISOString(),
    lastUsedAt: authorized.lastUsedAt?.toISOString() ?? "-infinity",
    id: authorized.application.id,
  };
  return values[field] ?? "";
}
