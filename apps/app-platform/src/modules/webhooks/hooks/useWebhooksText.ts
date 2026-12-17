import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import { createWebhooksTranslate } from "../services/createWebhooksTranslate.ts";

/**
 * The texts of the webhook screens in the language of the console; a
 * component that uses them renders again in a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useWebhooksText(): IWebhooksTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createWebhooksTranslate(language), [language]);
}
