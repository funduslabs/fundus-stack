import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../providers/HostProvider.tsx";
import { isWrongCode } from "../services/isWrongCode.ts";
import { useIdentityText } from "./useIdentityText.ts";

/**
 * The text for an error of a request that sent a code: a wrong code, or
 * what else the platform answered.
 *
 * @returns The function that turns an error (or none) into a text (or none).
 */
export function useCodeErrorText(): (error: Error | null) => string | undefined {
  const t = useIdentityText();
  const { i18n } = useHost();
  return (error) => {
    if (error === null) return undefined;
    return isWrongCode(error) ? t("wrongCode") : errorText(i18n, error);
  };
}
