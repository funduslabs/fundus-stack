import type { JSX, MouseEvent } from "react";
import { CommandList } from "../../components/components/Command.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretPickerListProps } from "../interfaces/ISecretPickerListProps.ts";
import { SecretPickerActions } from "./SecretPickerActions.tsx";
import { SecretPickerGroup } from "./SecretPickerGroup.tsx";

/**
 * The list of a `SecretPicker`: the recently used secrets, the entries of the
 * open folder or the results of the search, and the actions. The actions wait
 * for the entries: the first item of the list is the one Enter chooses.
 *
 * @param props See {@link ISecretPickerListProps}.
 * @returns The list.
 */
export function SecretPickerList(props: ISecretPickerListProps): JSX.Element {
  const { path, isSearching, onEntrySelect } = props;
  const t = useUiTranslation();
  const value = props.value ?? null;
  function handleMouseDown(event: MouseEvent): void {
    // The search keeps the focus, so the keyboard goes on working after a click on a folder.
    event.preventDefault();
  }
  return (
    <CommandList onMouseDown={handleMouseDown}>
      <SecretPickerGroup
        group="recent"
        heading={t("secretPicker.recent")}
        entries={isSearching ? [] : (props.recent ?? [])}
        isPathShown
        value={value}
        onSelect={onEntrySelect}
      />
      <SecretPickerGroup
        group="entries"
        heading={isSearching ? t("secretPicker.results") : t("secretPicker.folder")}
        entries={props.entries}
        isPathShown={isSearching}
        value={value}
        onSelect={onEntrySelect}
      />
      {!props.isLoading && (
        <SecretPickerActions
          path={path}
          canGoUp={!isSearching && path !== "/"}
          canCreate={props.canCreate ?? false}
          onPathChange={props.onPathChange}
          {...(props.onCreate && { onCreate: props.onCreate })}
        />
      )}
    </CommandList>
  );
}
