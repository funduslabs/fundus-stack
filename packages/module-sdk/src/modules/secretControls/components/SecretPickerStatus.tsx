import type { JSX } from "react";
import { Spinner } from "../../components/components/Spinner.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretPickerStatusProps } from "../interfaces/ISecretPickerStatusProps.ts";

/**
 * Below the list of a `SecretPicker`, a status that screen readers announce:
 * loading, a source that is unavailable or refuses the platform, the error of the product, or nothing to show.
 *
 * @param props See {@link ISecretPickerStatusProps}.
 * @returns The status, empty while there is nothing to say.
 */
export function SecretPickerStatus({
  isLoading,
  isEmpty,
  isSearching,
  isSourceUnavailable,
  isSourceRefused,
  error,
}: ISecretPickerStatusProps): JSX.Element {
  const t = useUiTranslation();
  function message(): string | null {
    if (isLoading) return t("secretPicker.loading");
    if (isSourceUnavailable) return t("secretPicker.sourceUnavailable");
    if (isSourceRefused) return t("secretPicker.sourceRefused");
    if (error !== undefined) return error;
    if (!isEmpty) return null;
    return isSearching ? t("secretPicker.noResults") : t("secretPicker.empty");
  }
  const text = message();
  return (
    <output
      data-slot="secret-picker-status"
      className="flex items-center justify-center gap-2 px-4 py-6 text-base text-fg-muted empty:p-0"
    >
      {text !== null && isLoading && <Spinner />}
      {text}
    </output>
  );
}
