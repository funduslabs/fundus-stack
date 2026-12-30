import { DialogDescription, DialogHeader } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IAccountContentProps } from "../interfaces/IAccountContentProps.ts";

/**
 * One area of the account beside the navigation: its title and description,
 * which stay, and its content, which scrolls and starts at the top in every area.
 *
 * @param props The area and what it shows.
 * @returns The right side of the account.
 */
export function AccountContent({ area, contentRef, children }: IAccountContentProps): JSX.Element {
  const { i18n } = useHost();
  const headingId = useId();
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <DialogHeader>
        <h2 id={headingId} className="text-lg font-display font-medium tracking-display text-fg">
          {i18n.fixed(`account.${area}`)}
        </h2>
        <DialogDescription>{i18n.fixed(`account.${area}Description`)}</DialogDescription>
      </DialogHeader>
      <section
        key={area}
        ref={contentRef}
        aria-labelledby={headingId}
        tabIndex={-1}
        className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-6 outline-none"
      >
        {children}
      </section>
    </div>
  );
}
