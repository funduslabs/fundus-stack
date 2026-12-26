import { Check, Pencil, ShieldAlert, UserPlus } from "lucide-react";
import type { ITimelineItem } from "../../components/interfaces/ITimelineItem.ts";
import { useConsoleText } from "./useConsoleText.ts";

/**
 * The recent activity of the tenant on the example console's overview page.
 *
 * @returns The timeline's items, newest first.
 */
export function useOverviewActivity(): readonly ITimelineItem[] {
  const t = useConsoleText();
  return [
    {
      id: "1",
      title: (
        <>
          <strong className="font-medium">{t("console.overviewPage.graceHopper")}</strong>{" "}
          {t("console.overviewPage.approvedAccessTo")}{" "}
          <strong className="font-medium">{t("console.overviewPage.warehouse")}</strong>
        </>
      ),
      description: t("console.overviewPage.accessValidity"),
      time: t("console.overviewPage.twoMinutesAgo"),
      icon: <Check />,
      tone: "success",
    },
    {
      id: "2",
      title: t("console.overviewPage.blockedCall"),
      description: t("console.overviewPage.blockedCallDetails"),
      time: t("console.overviewPage.oneHourAgo"),
      icon: <ShieldAlert />,
      tone: "danger",
    },
    {
      id: "3",
      title: t("console.overviewPage.editedPolicy"),
      time: t("console.overviewPage.yesterday"),
      icon: <Pencil />,
    },
    {
      id: "4",
      title: t("console.overviewPage.invitedMembers"),
      time: t("console.overviewPage.monday"),
      icon: <UserPlus />,
      tone: "data",
    },
  ];
}
