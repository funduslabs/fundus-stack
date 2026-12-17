import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAssigneeReachProps } from "../interfaces/IAssigneeReachProps.ts";

/**
 * Whom a team's assignment reaches; nothing for users and service accounts.
 *
 * @param props The assignee.
 * @returns The text.
 */
export function AssigneeReach({ assignee }: IAssigneeReachProps): JSX.Element | null {
  const { i18n } = useHost();
  if (assignee.type !== "teams") return null;
  return (
    <>{i18n.t(assignee.includeSubteams ? "orgAccess.grants.withSubteams" : "orgAccess.grants.directOnly")}</>
  );
}
