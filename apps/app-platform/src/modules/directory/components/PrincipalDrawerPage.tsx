import { cn, Page } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { usePrincipalAddress } from "../hooks/usePrincipalAddress.ts";
import type { IPrincipalDrawerPageProps } from "../interfaces/IPrincipalDrawerPageProps.ts";
import { PrincipalSelectionContext } from "../providers/PrincipalSelectionContext.ts";
import { PrincipalDrawer } from "./PrincipalDrawer.tsx";

/**
 * A `Page` whose lists of teams and members open them in a drawer on the right. On wide screens the page makes room
 * for the drawer. The address names what is open.
 *
 * @param props The content of the page and the access of a team in the drawer.
 * @returns The page and the drawer.
 */
export function PrincipalDrawerPage({ children, getAccessSection }: IPrincipalDrawerPageProps): JSX.Element {
  const { principal, open, openNext, goBack, close } = usePrincipalAddress();
  // Stays while the drawer closes, so it does not go blank on the way out.
  const isStep = goBack !== undefined;
  const [latest, setLatest] = useState({ principal, isStep });
  const isOpen = principal !== undefined;
  if (isOpen && (principal.id !== latest.principal?.id || isStep !== latest.isStep)) {
    setLatest({ principal, isStep });
  }
  const shown = principal ?? latest.principal;
  return (
    <>
      <PrincipalSelectionContext value={{ selected: principal, select: open, close }}>
        <Page
          // The width of the drawer and the padding of the page.
          className={cn(
            "transition-[padding] duration-200 ease-snappy in-data-drawer-resizing:transition-none",
            { "xl:pe-[calc(var(--drawer-width)+2.5rem)]": isOpen },
          )}
        >
          {children}
        </Page>
      </PrincipalSelectionContext>
      {shown !== undefined && (
        // From a team in the drawer to one of its members: going back shows the team again.
        <PrincipalSelectionContext value={{ selected: principal, select: openNext, close }}>
          <PrincipalDrawer
            principal={shown}
            isOpen={isOpen}
            onBack={isOpen || !latest.isStep ? goBack : close}
            onClose={close}
            getAccessSection={getAccessSection}
          />
        </PrincipalSelectionContext>
      )}
    </>
  );
}
