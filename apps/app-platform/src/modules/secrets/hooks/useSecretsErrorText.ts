import { FundusError } from "@fundusstack/platform-sdk/core";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import { KNOWN_SECRET_ERROR_CODES } from "../constants/KNOWN_SECRET_ERROR_CODES.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * Why a request about secrets failed, in the page's language: a text of its
 * own for what a user can act on, else the host's text or the platform's `detail`.
 *
 * @returns The function that describes an error.
 */
export function useSecretsErrorText(): (error: unknown) => string {
  const { i18n } = useHost();
  const t = useSecretsText();
  return (error) => {
    const code =
      error instanceof FundusError
        ? KNOWN_SECRET_ERROR_CODES.find((known) => known === error.code)
        : undefined;
    return code === undefined ? describeWriteError(i18n, error) : t(`error_${code}`);
  };
}
