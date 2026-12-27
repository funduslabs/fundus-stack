import { SecretPicker } from "../../secretControls/components/SecretPicker.tsx";
import { type JSX, useState } from "react";
import { usePickerEntries } from "../hooks/usePickerEntries.ts";
import { useRecentSecrets } from "../hooks/useRecentSecrets.ts";
import type { ISecretFieldPickerProps } from "../interfaces/ISecretFieldPickerProps.ts";

/**
 * The picker of a `SecretField` with the secrets the user may use.
 *
 * @param props See {@link ISecretFieldPickerProps}.
 * @returns The picker.
 */
export function SecretFieldPicker(props: ISecretFieldPickerProps): JSX.Element {
  const [search, setSearch] = useState("");
  const recent = useRecentSecrets();
  const { entries, canWrite, isLoading, sourceProblem, error } = usePickerEntries(props.path, search);
  function handleSearchChange(text: string): void {
    setSearch(text);
  }
  return (
    <SecretPicker
      path={props.path}
      onPathChange={props.onPathChange}
      search={search}
      onSearchChange={handleSearchChange}
      entries={entries}
      recent={recent}
      value={props.value}
      onSelect={props.onSelect}
      canCreate={canWrite}
      onCreate={props.onCreate}
      isLoading={isLoading}
      isSourceUnavailable={sourceProblem === "unavailable"}
      isSourceRefused={sourceProblem === "refused"}
      {...(error !== null && { error: error.message })}
    />
  );
}
