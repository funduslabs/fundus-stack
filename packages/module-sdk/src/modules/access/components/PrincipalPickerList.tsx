import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Fieldset } from "../../components/components/Field.tsx";
import { Spinner } from "../../components/components/Spinner.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IPrincipalPickerListProps } from "../interfaces/IPrincipalPickerListProps.ts";
import { principalKey } from "../services/principalKey.ts";
import { PrincipalPickerError } from "./PrincipalPickerError.tsx";
import { PrincipalPickerItem } from "./PrincipalPickerItem.tsx";

/**
 * The candidates of one kind as checkboxes, with a button for more of them.
 *
 * @param props See {@link IPrincipalPickerListProps}.
 * @returns The list, or that it loads, is empty or could not be read.
 */
export function PrincipalPickerList(props: IPrincipalPickerListProps): JSX.Element {
  const { candidates, error, onRetry, onLoadMore, selected, onSelectedChange, excluded } = props;
  const t = useUiTranslation();
  function handleLoadMore(): void {
    onLoadMore?.();
  }
  if (error !== undefined) return <PrincipalPickerError error={error} onRetry={onRetry} />;
  if (props.isLoading === true) return <Spinner label={t("principalPicker.loading")} />;
  if (candidates.length === 0)
    return <p className="text-base text-fg-muted">{t.fixed("principalPicker.none")}</p>;
  return (
    <Fieldset legend={<span className="sr-only">{t.fixed("principalPicker.results")}</span>}>
      <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
        {candidates.map((candidate) => (
          <PrincipalPickerItem
            key={principalKey(candidate)}
            candidate={candidate}
            selected={selected}
            onSelectedChange={onSelectedChange}
            excluded={excluded}
          />
        ))}
      </ul>
      {props.hasMore === true && (
        <Button
          type="button"
          variant="ghost"
          isLoading={props.isLoadingMore ?? false}
          onClick={handleLoadMore}
        >
          {t.fixed("principalPicker.loadMore")}
        </Button>
      )}
    </Fieldset>
  );
}
