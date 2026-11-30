import type { Session } from "../interfaces/Session.ts";
import type { SessionSortField } from "../interfaces/SessionSortField.ts";

/**
 * The cursor value of a session for a sort field.
 */
export function sessionSortValueOf(session: Session, field: string): string {
  const values: Readonly<Record<SessionSortField, string>> = {
    createdAt: session.createdAt.toISOString(),
    lastActiveAt: session.lastActiveAt.toISOString(),
    id: session.id,
  };
  return values[field as SessionSortField];
}
