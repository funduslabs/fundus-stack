import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import { type MouseEvent, useContext } from "react";
import type { ISelectablePrincipal } from "../interfaces/ISelectablePrincipal.ts";
import { PrincipalSelectionContext } from "../providers/PrincipalSelectionContext.ts";

/**
 * Lets a click on the link of a user, team or service account open its details in the drawer of the page.
 *
 * @param principal The user, team or service account.
 * @returns Whether it is open, and the handler of the link.
 */
export function usePrincipalSelection(principal: IPrincipalReference): ISelectablePrincipal {
  const selection = useContext(PrincipalSelectionContext);
  function handleClick(event: MouseEvent): void {
    const isForNewTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (selection === undefined || isForNewTab) return;
    event.preventDefault();
    selection.select(principal);
  }
  return { isSelected: selection?.selected?.id === principal.id, handleClick };
}
