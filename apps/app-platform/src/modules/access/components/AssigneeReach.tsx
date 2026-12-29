import type { JSX } from "react";
import type { IAssigneeReachProps } from "../interfaces/IAssigneeReachProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Whom a team's assignment reaches; nothing for users and service accounts.
 *
 * @param props The assignee.
 * @returns The text.
 */
export function AssigneeReach({ assignee }: IAssigneeReachProps): JSX.Element | null {
  const t = useAccessText();
  if (assignee.type !== "teams") return null;
  return <>{t.fixed(assignee.shouldIncludeSubteams ? "grantsWithSubteams" : "grantsDirectOnly")}</>;
}
