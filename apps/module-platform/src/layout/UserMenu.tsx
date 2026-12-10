import {
  AppShellTopBarItem,
  Avatar,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@funduslabs/ui";
import { useNavigate } from "@tanstack/react-router";
import { AppWindow, LogOut } from "lucide-react";
import { useHost } from "../host/HostContext.tsx";

/** The signed-in user's avatar at the right of the top bar, with their applications and sign-out. */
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
        <DropdownMenuLabel>{i18n.t("shell.signedInAs", { name })}</DropdownMenuLabel>
        <DropdownMenuSeparator />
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
