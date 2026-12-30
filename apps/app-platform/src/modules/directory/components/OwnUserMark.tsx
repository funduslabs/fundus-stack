import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IOwnUserMarkProps } from "../interfaces/IOwnUserMarkProps.ts";

/**
 * “(You)” after the name of the signed-in user.
 *
 * @param props The id of whom the name belongs to.
 * @returns The mark; nothing for anybody else.
 */
export function OwnUserMark({ id }: IOwnUserMarkProps): JSX.Element | null {
  const { session } = useHost();
  const t = useDirectoryText();
  if (id !== session.principal.id) return null;
  return <span className="shrink-0 font-normal text-fg-muted">{t.fixed("usersYou")}</span>;
}
