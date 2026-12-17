import type { HostAccess, HostSession } from "../interfaces/hostState.ts";

/**
 * The user's session as other permissions change it; `onPermissions` runs
 * before the listeners, `has` answers from the current permissions.
 *
 * @param initial The session the page starts with.
 * @param onPermissions Runs with the new session when the permissions change.
 * @returns The access and its check `has`.
 */
export function createAccess(
  initial: HostSession,
  onPermissions: (session: HostSession) => void,
): HostAccess & { readonly has: (permission: string) => boolean } {
  let session = initial;
  let granted = new Set(session.permissions);
  const listeners = new Set<() => void>();
  return {
    session: () => session,
    has: (permission) => granted.has(permission),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setPermissions: (permissions) => {
      session = { ...session, permissions };
      granted = new Set(permissions);
      onPermissions(session);
      for (const listener of listeners) listener();
    },
  };
}
