import type { JSX } from "react";
import { ListSkeleton } from "../../components/components/ListSkeleton.tsx";
import { SkeletonGroup } from "../../components/components/SkeletonGroup.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretPickerStatusProps } from "../interfaces/ISecretPickerStatusProps.ts";

/**
 * Below the list of a `SecretPicker`, a status that screen readers announce:
 * placeholders of its entries while they load, a source that is unavailable or refuses the platform, the error of the
 * product, or nothing to show.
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
    if (isSourceUnavailable) return t("secretPicker.sourceUnavailable");
    if (isSourceRefused) return t("secretPicker.sourceRefused");
    if (error !== undefined) return error;
    if (!isEmpty) return null;
    return isSearching ? t("secretPicker.noResults") : t("secretPicker.empty");
  }
  if (isLoading) {
    return (
      <SkeletonGroup label={t("secretPicker.loading")} data-slot="secret-picker-status">
        <ListSkeleton count={4} className="p-2" rowClassName="h-9 px-2.5" />
      </SkeletonGroup>
    );
  }
  const text = message();
  return (
    <output
      data-slot="secret-picker-status"
      className="flex items-center justify-center gap-2 px-4 py-6 text-base text-fg-muted empty:p-0"
    >
      {text}
    </output>
  );
}
