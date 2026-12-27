import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { EndSessionButton } from "../components/EndSessionButton.tsx";
import type { IOwnSession } from "../interfaces/IOwnSession.ts";
import { useIdentityText } from "./useIdentityText.ts";

/**
 * The columns of the user's sessions: sign-in, last activity, address,
 * browser, and signing out every session but this one.
 *
 * @returns The columns.
 */
export function useSessionColumns(): readonly IDataTableColumn<IOwnSession>[] {
  const t = useIdentityText();
  const { i18n } = useHost();
  return [
    {
      id: "method",
      header: t("sessionMethod"),
      cell: (session) => (
        <span className="flex items-center gap-2 font-medium">
          {t(session.method === "sso" ? "methodSso" : "methodEmailCode")}
          {session.isCurrent && <Badge tone="data">{t("currentSession")}</Badge>}
        </span>
      ),
    },
    {
      id: "lastActiveAt",
      header: t("sessionLastActive"),
      cell: (session) => formatDateTime(i18n.language, session.lastActiveAt),
    },
    { id: "ipAddress", header: t("sessionAddress"), cell: (session) => session.ipAddress ?? "–" },
    {
      id: "userAgent",
      header: t("sessionDevice"),
      cell: (session) => (
        <span className="block max-w-64 truncate" title={session.userAgent ?? undefined}>
          {session.userAgent ?? "–"}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("actions")}</span>,
      align: "end",
      cell: (session) => (session.isCurrent ? null : <EndSessionButton session={session} />),
    },
  ];
}
