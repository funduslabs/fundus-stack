import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import { type JSX, useRef, useState } from "react";
import { useAccountArea } from "../hooks/useAccountArea.ts";
import { useDialogReturnFocus } from "../hooks/useDialogReturnFocus.ts";
import { useOpenAccount } from "../hooks/useOpenAccount.ts";
import type { IAccountDialogProps } from "../interfaces/IAccountDialogProps.ts";
import { AccountContent } from "./AccountContent.tsx";
import { AccountNavigation } from "./AccountNavigation.tsx";

/**
 * The user's account above the current page: the profile and the
 * applications the user allowed, one at a time beside their navigation. The
 * address says which one is open (`?account=profile`), so it survives a
 * reload and can be linked. As high as the window allows, so it keeps its
 * size when the area changes.
 *
 * @param props What each area shows.
 * @returns The dialog, closed while the address names no area.
 */
export function AccountDialog({ areas }: IAccountDialogProps): JSX.Element {
  const area = useAccountArea();
  const open = useOpenAccount();
  const { onOpenAutoFocus, onCloseAutoFocus } = useDialogReturnFocus();
  const content = useRef<HTMLElement>(null);
  function handleOpenAutoFocus(event: Event): void {
    onOpenAutoFocus();
    // Into the area the user asked for, not onto the first entry of the navigation.
    event.preventDefault();
    content.current?.focus();
  }
  // What shows while the dialog fades out, when the address names no area any more.
  const [shown, setShown] = useState(area ?? "profile");
  if (area !== undefined && area !== shown) setShown(area);
  return (
    <Dialog open={area !== undefined} onOpenChange={(isOpen) => !isOpen && open()}>
      <DialogContent
        size="xl"
        className="h-[min(52rem,calc(100dvh-2rem))] max-w-5xl overflow-hidden md:flex-row"
        onOpenAutoFocus={handleOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <AccountNavigation area={shown} />
        <AccountContent area={shown} contentRef={content}>
          {areas[shown]}
        </AccountContent>
      </DialogContent>
    </Dialog>
  );
}
