import type { JSX } from "react";
import { ListSkeleton } from "../../components/components/ListSkeleton.tsx";
import { SkeletonGroup } from "../../components/components/SkeletonGroup.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";

/**
 * The candidates of a `PrincipalPicker` while they load: checkboxes with a name and a detail.
 *
 * @returns The placeholders.
 */
export function PrincipalPickerSkeleton(): JSX.Element {
  const t = useUiTranslation();
  return (
    <SkeletonGroup label={t("principalPicker.loading")}>
      <ListSkeleton count={5} hasDescription className="gap-3" rowClassName="items-start gap-3" />
    </SkeletonGroup>
  );
}
