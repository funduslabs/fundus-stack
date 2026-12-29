import { NeverRecord } from "@fundusstack/module-sdk";
import { usePlatformRuntime, useSupportTarget } from "@fundusstack/module-sdk/host";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@fundusstack/module-sdk/components";
import { useLocation } from "@tanstack/react-router";
import { type JSX, useSyncExternalStore } from "react";
import { useDialogReturnFocus } from "../hooks/useDialogReturnFocus.ts";
import { useHost } from "../hooks/useHost.ts";
import { useRequestedSupport } from "../hooks/useRequestedSupport.ts";
import { SupportContent } from "./SupportContent.tsx";

/** A click beside the dialog does not throw away what somebody has written. */
function keepOpen(event: Event): void {
  event.preventDefault();
}

/**
 * The help above the current page, opened by a `SupportButton` of any
 * module, the menus and an address with `?support=open`. The page stays as
 * it is behind it. An installation with a contact link has no dialog: its
 * buttons and menus are that link.
 *
 * @returns The dialog, closed until somebody asks for help.
 */
export function SupportDialog(): JSX.Element {
  const { i18n } = useHost();
  const { support } = usePlatformRuntime();
  useRequestedSupport();
  const request = useSyncExternalStore(support.subscribe, support.get);
  const hasModule = useSupportTarget().kind === "module";
  const path = useLocation({ select: (location) => location.pathname });
  const returnFocus = useDialogReturnFocus();
  const handleOpenChange = (isOpen: boolean): void => {
    if (!isOpen) support.close();
  };
  return (
    <NeverRecord>
      <Dialog open={request !== undefined && hasModule} onOpenChange={handleOpenChange}>
        <DialogContent size="lg" aria-describedby={undefined} onInteractOutside={keepOpen} {...returnFocus}>
          <DialogHeader>
            <DialogTitle>{i18n.fixed("support.title")}</DialogTitle>
          </DialogHeader>
          {request !== undefined && (
            <SupportContent variant="dialog" request={request} onClose={support.close} path={path} />
          )}
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
