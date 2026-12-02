import {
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

/** The signed-in user at the foot of the sidebar, with their applications and sign-out. */
export function UserMenu() {
  const { i18n, session, signOut } = useHost();
  const navigate = useNavigate();
  const name = session.principal.displayName;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={i18n.t("shell.userMenu", { name })}
        className="flex h-10 w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 text-start hover:bg-hover focus-ring"
      >
        <Avatar name={name} size="sm" />
        <span className="min-w-0 flex-1 truncate font-medium" data-testid="user-name">
          {name}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-56">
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
