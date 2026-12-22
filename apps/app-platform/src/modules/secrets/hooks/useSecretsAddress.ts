import { useSearch } from "@tanstack/react-router";
import type { ISecretsAddress } from "../interfaces/ISecretsAddress.ts";

/**
 * What the address of the secret pages opens. Never a value: only paths,
 * names and the tab are part of an address.
 *
 * @returns The secret or folder of the address.
 */
export function useSecretsAddress(): ISecretsAddress {
  const search: Readonly<Record<string, unknown>> = useSearch({ strict: false });
  const { reference, path, tab } = search;
  return {
    reference: typeof reference === "string" ? reference : undefined,
    path: typeof path === "string" && path !== "" ? path : "/",
    tab: tab === "access" ? "access" : "contents",
  };
}
