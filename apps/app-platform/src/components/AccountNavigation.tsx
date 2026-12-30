import { DialogTitle, SidebarItem } from "@fundusstack/module-sdk/components";
import { AppWindow, UserRound } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useOpenAccount } from "../hooks/useOpenAccount.ts";
import type { IAccountNavigationProps } from "../interfaces/IAccountNavigationProps.ts";

/**
 * The left side of the account, above the area on a small screen: its title and its areas.
 *
 * @param props The area that shows.
 * @returns The title and the navigation.
 */
export function AccountNavigation({ area }: IAccountNavigationProps): JSX.Element {
  const { i18n } = useHost();
  const open = useOpenAccount();
  return (
    <div className="flex shrink-0 flex-col gap-3 border-b border-border bg-surface-sunken/60 p-4 md:w-60 md:border-r md:border-b-0 md:pt-6">
      <DialogTitle className="px-2">{i18n.fixed("account.title")}</DialogTitle>
      <nav aria-label={i18n.t("account.title")} className="flex flex-col gap-0.5">
        <SidebarItem
          icon={<UserRound aria-hidden="true" />}
          isActive={area === "profile"}
          onClick={() => open("profile")}
        >
          {i18n.fixed("account.profile")}
        </SidebarItem>
        <SidebarItem
          icon={<AppWindow aria-hidden="true" />}
          isActive={area === "applications"}
          onClick={() => open("applications")}
        >
          {i18n.fixed("account.applications")}
        </SidebarItem>
      </nav>
    </div>
  );
}
