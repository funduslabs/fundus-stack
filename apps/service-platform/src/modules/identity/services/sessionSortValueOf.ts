import type { ISession } from "../interfaces/ISession.ts";
import type { ISessionSortField } from "../interfaces/ISessionSortField.ts";

/**
 * The cursor value of a session for a sort field.
 */
export function sessionSortValueOf(session: ISession, field: string): string {
  const values: Readonly<Record<string, string>> = {
    createdAt: session.createdAt.toISOString(),
    lastActiveAt: session.lastActiveAt.toISOString(),
    id: session.id,
  } satisfies Record<ISessionSortField, string>;
  return values[field] ?? session.id;
}
