import {
  AppShellTopBarItem,
  Avatar,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { AppWindow, LogOut, Route, UserRound } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useTours } from "../hooks/useTours.ts";

/**
 * The signed-in user's avatar at the right of the top bar, with their profile, applications,
 * the tours the modules offer in a demo, and sign-out.
 *
 * @returns The menu.
 */
export function UserMenu(): JSX.Element {
  const { i18n, session, signOut } = useHost();
  const navigate = useNavigate();
  const tours = useTours();
  const name = session.principal.displayName;
  function handleProfileSelect(): void {
    void navigate({ to: "/account/profile" });
  }
  function handleApplicationsSelect(): void {
    void navigate({ to: "/account/applications" });
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppShellTopBarItem shape="round" aria-label={i18n.t("shell.userMenu", { name })}>
          <Avatar name={name} size="lg" />
        </AppShellTopBarItem>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" className="w-56">
        <DropdownMenuItem onSelect={handleProfileSelect}>
          <UserRound aria-hidden="true" /> {i18n.t("shell.profile")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleApplicationsSelect}>
          <AppWindow aria-hidden="true" /> {i18n.t("shell.myApplications")}
        </DropdownMenuItem>
        {tours.map(({ key, title, start }) => (
          <DropdownMenuItem key={key} onSelect={start}>
            <Route aria-hidden="true" /> {title}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onSelect={signOut}>
          <LogOut aria-hidden="true" /> {i18n.t("shell.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
