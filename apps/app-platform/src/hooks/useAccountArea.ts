import { useSearch } from "@tanstack/react-router";
import { ACCOUNT_AREAS } from "../constants/ACCOUNT_AREAS.ts";
import type { IAccountArea } from "../interfaces/IAccountArea.ts";

/**
 * The area of the user's account the address opens above the page (`?account=profile`).
 *
 * @returns The area; `undefined` while the account is closed.
 */
export function useAccountArea(): IAccountArea | undefined {
  return useSearch({
    strict: false,
    select: (search: Record<string, unknown>) => ACCOUNT_AREAS.find((area) => area === search["account"]),
  });
}
