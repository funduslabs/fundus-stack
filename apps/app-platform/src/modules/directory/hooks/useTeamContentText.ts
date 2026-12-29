import { useHost } from "../../../hooks/useHost.ts";
import type { ISubteamsToggleProps } from "../interfaces/ISubteamsToggleProps.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Says how many subteams and members are below a team, such as "4 Subteams and 2 Members".
 *
 * @param args The team and whether its members count.
 * @returns The text, in the page's language.
 */
export function useTeamContentText({
  team,
  hasMembers,
}: Pick<ISubteamsToggleProps, "team" | "hasMembers">): string {
  const { language } = useHost().i18n;
  const t = useDirectoryText();
  const { subteams, members = 0 } = team.counts ?? {};
  const parts = [
    ...(subteams === undefined ? [t("teamsSubteams")] : []),
    ...(subteams ? [t("teamsSubteamsCount", { count: subteams })] : []),
    ...(hasMembers && members > 0 ? [t("teamsMembersCount", { count: members })] : []),
  ];
  return new Intl.ListFormat(language).format(parts);
}
