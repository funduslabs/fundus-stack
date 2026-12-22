import { useState } from "react";
import type { IUrlFieldProps } from "../interfaces/IUrlFieldProps.ts";
import type { IUrlFieldState } from "../interfaces/IUrlFieldState.ts";
import { urlMatchOf } from "../services/urlMatchOf.ts";
import { urlProblemOf } from "../services/urlProblemOf.ts";
import { useUrlSources } from "./useUrlSources.ts";

/**
 * Whether the URL of a `UrlField` comes from a source or is a custom one: as
 * recognised from the URL, until the user switches or types.
 *
 * @param props The props of the field.
 * @returns What the field shows and its handlers.
 */
export function useUrlField({ value, onChange }: IUrlFieldProps): IUrlFieldState {
  const loaded = useUrlSources();
  // The id of the source the user switched to, `null` for a custom URL, `undefined` while the URL decides.
  const [choice, setChoice] = useState<string | null>();
  const [customUrl, setCustomUrl] = useState("");
  const chosen = loaded.find(({ id }) => id === choice);
  const match = urlMatchOf(value, chosen === undefined ? loaded : [chosen, ...loaded]);
  const source = value === "" ? chosen : match?.source;
  function handleValueChange(next: string): void {
    // A URL that happens to be an address stays editable while the user types.
    setChoice(null);
    onChange(next);
  }
  function handleSourceChange(id: string | null): void {
    setChoice(id);
    if (id === null) {
      if (value === "" && customUrl !== "") onChange(customUrl);
      return;
    }
    const target = loaded.filter((candidate) => candidate.id === id);
    if (value === "" || urlMatchOf(value, target) !== undefined) return;
    setCustomUrl(value);
    onChange("");
  }
  return {
    // A source without an address has nothing to choose, unless the URL is one it no longer has.
    sources: loaded.filter(({ id, addresses }) => addresses.length > 0 || id === match?.source.id),
    source: choice === null ? undefined : source,
    address: match?.address,
    problem: match === undefined ? undefined : urlProblemOf(match),
    handleValueChange,
    handleSourceChange,
  };
}
