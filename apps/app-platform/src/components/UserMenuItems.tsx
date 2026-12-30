import { DropdownMenuItem } from "@fundusstack/module-sdk/components";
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
export function UserMenuItems({
  onProfileSelect,
  onApplicationsSelect,
  onSupportSelect,
}: IUserMenuItemsProps): JSX.Element {
  const { i18n, signOut } = useHost();
  const tours = useTours();
  return (
    <>
      <DropdownMenuItem onSelect={onProfileSelect}>
        <UserRound aria-hidden="true" /> {i18n.fixed("shell.profile")}
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={onApplicationsSelect}>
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
