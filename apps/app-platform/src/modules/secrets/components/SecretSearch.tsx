import { DataTableToolbar, Input } from "@fundusstack/module-sdk/components";
import { Search } from "lucide-react";
import type { ChangeEvent, JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretSearchProps } from "../interfaces/ISecretSearchProps.ts";

/**
 * The search in every folder, above the table.
 *
 * @param props The text and what takes a new one.
 * @returns The toolbar.
 */
export function SecretSearch({ value, onChange }: ISecretSearchProps): JSX.Element {
  const t = useSecretsText();
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value);
  }
  const search = (
    <Input
      type="search"
      leading={<Search />}
      className="w-full sm:w-sm"
      aria-label={t("search")}
      placeholder={t("searchPlaceholder")}
      value={value}
      onChange={handleChange}
    />
  );
  return <DataTableToolbar search={search} />;
}
