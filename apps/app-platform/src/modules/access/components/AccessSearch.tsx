import { Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX, KeyboardEvent } from "react";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IAccessSearchProps } from "../interfaces/IAccessSearchProps.ts";

/**
 * The search above a choice of roles or permissions.
 *
 * @param props The kind, the text and its change.
 * @returns The field.
 */
export function AccessSearch({ kind, search, onSearchChange }: IAccessSearchProps): JSX.Element {
  const t = useAccessText();
  const label = t(ACCESS_KIND_TEXTS[kind].search);
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onSearchChange(event.target.value);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    // Enter ends the typing; it must not submit the form around the field.
    if (event.key === "Enter") event.preventDefault();
  }
  return (
    <Input
      type="search"
      placeholder={label}
      aria-label={label}
      value={search}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
    />
  );
}
