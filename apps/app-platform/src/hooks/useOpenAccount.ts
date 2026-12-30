import { useNavigate } from "@tanstack/react-router";
import type { IOpenAccount } from "../interfaces/IOpenAccount.ts";
import { useAccountArea } from "./useAccountArea.ts";

/**
 * Opens the user's account above the current page, which stays as it is, and
 * closes it. Only opening it adds an entry to the history, so going back
 * closes it, whichever areas the user looked at.
 *
 * @returns The function that opens an area; without one it closes the account.
 */
export function useOpenAccount(): IOpenAccount {
  const navigate = useNavigate();
  const isOpen = useAccountArea() !== undefined;
  return (area) =>
    void navigate({
      to: ".",
      search: ({ account: _open, ...rest }: Record<string, unknown>) =>
        area === undefined ? rest : { ...rest, account: area },
      hash: true,
      state: true,
      replace: isOpen,
      resetScroll: false,
    });
}
