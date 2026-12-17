import {
  AppShellTopBarItem,
  Avatar,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { AppWindow, LogOut, UserRound } from "lucide-react";
import { useHost } from "../providers/HostProvider.tsx";

/** The signed-in user's avatar at the right of the top bar, with their profile, applications and sign-out. */
export function UserMenu() {
  const { i18n, session, signOut } = useHost();
  const navigate = useNavigate();
  const name = session.principal.displayName;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppShellTopBarItem shape="round" aria-label={i18n.t("shell.userMenu", { name })}>
          <Avatar name={name} size="lg" />
        </AppShellTopBarItem>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" className="w-56">
        <DropdownMenuItem onSelect={() => void navigate({ to: "/account/profile" })}>
          <UserRound aria-hidden="true" /> {i18n.t("shell.profile")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void navigate({ to: "/account/applications" })}>
          <AppWindow aria-hidden="true" /> {i18n.t("shell.myApplications")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={signOut}>
          <LogOut aria-hidden="true" /> {i18n.t("shell.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
