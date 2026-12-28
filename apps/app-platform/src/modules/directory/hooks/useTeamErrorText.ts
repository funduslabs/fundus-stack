import { FundusError } from "@fundusstack/platform-sdk/core";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Puts the refusal to save a team into words. Of a team itself, only a move
 * can give access, so `permission_not_held` speaks of the parent team.
 *
 * @returns The function that returns the text of an error, in the page's language.
 */
export function useTeamErrorText(): (error: unknown) => string {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (error) =>
    error instanceof FundusError && error.code === "permission_not_held"
      ? t("teamsMoveNotHeld")
      : describeWriteError(i18n, error);
}
