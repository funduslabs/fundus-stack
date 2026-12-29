import { DropdownMenuItem } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { AppWindow, LogOut, Route, UserRound } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useTours } from "../hooks/useTours.ts";
import type { IUserMenuItemsProps } from "../interfaces/IUserMenuItemsProps.ts";
import { SupportMenuItem } from "./SupportMenuItem.tsx";

/**
 * The items of the user menu.
 *
 * @param props See {@link IUserMenuItemsProps}.
 * @returns The items.
 */
export function UserMenuItems({ onSupportSelect }: IUserMenuItemsProps): JSX.Element {
  const { i18n, signOut } = useHost();
  const navigate = useNavigate();
  const tours = useTours();
  function handleProfileSelect(): void {
    void navigate({ to: "/account/profile" });
  }
  function handleApplicationsSelect(): void {
    void navigate({ to: "/account/applications" });
  }
  return (
    <>
      <DropdownMenuItem onSelect={handleProfileSelect}>
        <UserRound aria-hidden="true" /> {i18n.fixed("shell.profile")}
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={handleApplicationsSelect}>
        <AppWindow aria-hidden="true" /> {i18n.fixed("shell.myApplications")}
      </DropdownMenuItem>
      {tours.map(({ key, title, start }) => (
        <DropdownMenuItem key={key} onSelect={start}>
          <Route aria-hidden="true" /> {title}
        </DropdownMenuItem>
      ))}
      <SupportMenuItem onSelect={onSupportSelect} />
      <DropdownMenuItem onSelect={signOut}>
        <LogOut aria-hidden="true" /> {i18n.fixed("shell.signOut")}
      </DropdownMenuItem>
    </>
  );
}
