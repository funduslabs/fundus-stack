import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IDirectoryTranslate } from "../interfaces/IDirectoryTranslate.ts";
import { createDirectoryTranslate } from "../services/createDirectoryTranslate.ts";

/**
 * The texts of the directory screens (users, invitations, teams, service
 * accounts) in the language of the console; a component that uses them
 * renders again in a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useDirectoryText(): IDirectoryTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createDirectoryTranslate(language), [language]);
}
