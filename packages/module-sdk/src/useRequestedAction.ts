import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

/**
 * Answers a command of the host's command menu (`commands` of the manifest):
 * when the page was opened with `?action=<action>`, calls `onRequest` once,
 * for example to open a create dialog, and removes the parameter from the
 * address so going back or reloading does not repeat it. The host's own
 * pages answer their commands the same way.
 * @param action The `action` of the command, e.g. `create`.
 * @param onRequest What the page does; only the latest function is called.
 */
export function useRequestedAction(action: string, onRequest: () => void): void {
  const isRequested = useSearch({
    strict: false,
    select: (search: Record<string, unknown>) => search["action"] === action,
  });
  const navigate = useNavigate();
  const latest = useRef(onRequest);
  useEffect(() => {
    latest.current = onRequest;
  });
  useEffect(() => {
    if (!isRequested) return;
    latest.current();
    void navigate({
      to: ".",
      search: ({ action: _requested, ...rest }: Record<string, unknown>) => rest,
      replace: true,
    });
  }, [isRequested, navigate]);
}
