import { Check, ShieldAlert, TriangleAlert } from "lucide-react";
import type { ITimelineItem } from "../../components/interfaces/ITimelineItem.ts";
import { Code } from "../../components/components/Code.tsx";
import type { IMcpServer } from "../interfaces/IMcpServer.ts";
import { useConsoleText } from "./useConsoleText.ts";

/**
 * The recent events of a server on its page in the example console.
 *
 * @param server The server.
 * @returns The timeline's items, newest first.
 */
export function useServerActivity(server: IMcpServer): readonly ITimelineItem[] {
  const t = useConsoleText();
  return [
    {
      id: "1",
      title: (
        <>
          {t("console.serverDetailPage.schemaOf")} <Code>{t("console.serverDetailPage.searchCode")}</Code>{" "}
          {t("console.serverDetailPage.changed")}
        </>
      ),
      description: t("console.serverDetailPage.schemaChangeDetails"),
      time: t("console.serverDetailPage.twoHoursAgo"),
      icon: <TriangleAlert />,
      tone: "warning",
    },
    {
      id: "2",
      title: t("console.serverDetailPage.policyBlocked"),
      description: t("console.serverDetailPage.policyBlockedDetails"),
      time: t("console.serverDetailPage.fiveHoursAgo"),
      icon: <ShieldAlert />,
      tone: "danger",
    },
    {
      id: "3",
      title: t("console.serverDetailPage.approvedNewTools", { owner: server.owner }),
      time: t("console.serverDetailPage.yesterday"),
      icon: <Check />,
      tone: "success",
    },
    {
      id: "4",
      title: t("console.serverDetailPage.serverConnected"),
      time: t("console.serverDetailPage.connectedOn"),
    },
  ];
}
