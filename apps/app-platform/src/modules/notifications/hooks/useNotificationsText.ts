import { useMemo } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { INotificationsTranslate } from "../interfaces/INotificationsTranslate.ts";
import { createNotificationsTranslate } from "../services/createNotificationsTranslate.ts";

/**
 * The texts of the notifications in the language of the console; a
 * component that uses them renders again in a new language at once.
 *
 * @returns The notifications' `t`.
 */
export function useNotificationsText(): INotificationsTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createNotificationsTranslate(language), [language]);
}
