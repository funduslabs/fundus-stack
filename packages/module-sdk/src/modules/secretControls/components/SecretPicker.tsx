import type { JSX } from "react";
import { Command, CommandInput } from "../../components/components/Command.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { cn } from "../../components/services/cn.ts";
import { useSecretPickerNavigation } from "../hooks/useSecretPickerNavigation.ts";
import type { ISecretPickerProps } from "../interfaces/ISecretPickerProps.ts";
import { SecretPickerList } from "./SecretPickerList.tsx";
import { SecretPickerStatus } from "./SecretPickerStatus.tsx";

/**
 * A searchable list of secrets to choose one from, e.g. in the popover of a
 * secret field. It shows the recently used secrets and the open folder or,
 * while the user searches, the results the product found, each as path and
 * name. Enter opens a folder or chooses a secret, Backspace in the empty
 * search goes up a level. Presentational: the product loads the entries.
 *
 * @param props See {@link ISecretPickerProps}.
 * @returns The search, the path of the open folder, the list and its status.
 */
export function SecretPicker(props: ISecretPickerProps): JSX.Element {
  const t = useUiTranslation();
  const isSearching = props.search.trim() !== "";
  const { handleEntrySelect, handleKeyDown } = useSecretPickerNavigation(props);
  return (
    <Command
      shouldFilter={false}
      loop
      label={props["aria-label"] ?? t("secretPicker.label")}
      data-slot="secret-picker"
      className={cn("rounded-md border border-border", props.className)}
    >
      <CommandInput
        value={props.search}
        onValueChange={props.onSearchChange}
        onKeyDown={handleKeyDown}
        placeholder={props.placeholder ?? t("secretPicker.search")}
      />
      {!isSearching && (
        <p className="rule-b truncate px-4 py-2 font-mono text-sm text-fg-muted">{props.path}</p>
      )}
      <SecretPickerList {...props} isSearching={isSearching} onEntrySelect={handleEntrySelect} />
      <SecretPickerStatus
        isLoading={props.isLoading ?? false}
        isEmpty={props.entries.length === 0}
        isSearching={isSearching}
        isSourceUnavailable={props.isSourceUnavailable ?? false}
        isSourceRefused={props.isSourceRefused ?? false}
        error={props.error}
      />
    </Command>
  );
}
