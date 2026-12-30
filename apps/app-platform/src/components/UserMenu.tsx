import { useSupport } from "@fundusstack/module-sdk";
import {
  AppShellTopBarItem,
  Avatar,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAfterMenu } from "../hooks/useAfterMenu.ts";
import { useHost } from "../hooks/useHost.ts";
import { useOpenAccount } from "../hooks/useOpenAccount.ts";
import { UserMenuItems } from "./UserMenuItems.tsx";

/**
 * The signed-in user's avatar at the right of the top bar, with their profile, applications,
 * the tours the modules offer in a demo, the help of the installation if it has one, and sign-out.
 *
 * @returns The menu.
 */
export function UserMenu(): JSX.Element {
  const { i18n, session } = useHost();
  const support = useSupport();
  const openAccount = useOpenAccount();
  const profile = useAfterMenu(() => openAccount("profile"));
  const applications = useAfterMenu(() => openAccount("applications"));
  const help = useAfterMenu(() => support.open());
  function handleCloseAutoFocus(): void {
    for (const item of [profile, applications, help]) item.handleCloseAutoFocus();
  }
  const name = session.principal.displayName;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppShellTopBarItem shape="round" aria-label={i18n.t("shell.userMenu", { name })}>
          <Avatar name={name} size="lg" />
        </AppShellTopBarItem>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" className="w-56" onCloseAutoFocus={handleCloseAutoFocus}>
        <UserMenuItems
          onProfileSelect={profile.handleSelect}
          onApplicationsSelect={applications.handleSelect}
          onSupportSelect={help.handleSelect}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
