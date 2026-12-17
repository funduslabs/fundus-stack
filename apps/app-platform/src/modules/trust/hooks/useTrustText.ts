import { useMemo } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { ITrustTranslate } from "../interfaces/ITrustTranslate.ts";
import { createTrustTranslate } from "../services/createTrustTranslate.ts";

/**
 * The texts of the trust screens in the language of the console; a
 * component that uses them renders again in a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useTrustText(): ITrustTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createTrustTranslate(language), [language]);
}
