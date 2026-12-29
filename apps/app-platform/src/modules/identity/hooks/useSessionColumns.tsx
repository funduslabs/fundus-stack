import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IOwnSession } from "../interfaces/IOwnSession.ts";
import { useIdentityText } from "./useIdentityText.ts";

/**
 * The columns of the user's sessions: sign-in, last activity, address
 * and browser.
 *
 * @returns The columns.
 */
export function useSessionColumns(): readonly IDataTableColumn<IOwnSession>[] {
  const t = useIdentityText();
  const { i18n } = useHost();
  return [
    {
      id: "method",
      header: t.fixed("sessionMethod"),
      cell: (session) => (
        <span className="flex items-center gap-2 font-medium">
          {t.fixed(session.method === "sso" ? "methodSso" : "methodEmailCode")}
          {session.isCurrent && <Badge tone="data">{t.fixed("currentSession")}</Badge>}
        </span>
      ),
    },
    {
      id: "lastActiveAt",
      header: t.fixed("sessionLastActive"),
      cell: (session) => formatDateTime(i18n.language, session.lastActiveAt),
    },
    { id: "ipAddress", header: t.fixed("sessionAddress"), cell: (session) => session.ipAddress ?? "–" },
    {
      id: "userAgent",
      header: t.fixed("sessionDevice"),
      cell: (session) => (
        <span className="block max-w-64 truncate" title={session.userAgent ?? undefined}>
          {session.userAgent ?? "–"}
        </span>
      ),
    },
  ];
}
