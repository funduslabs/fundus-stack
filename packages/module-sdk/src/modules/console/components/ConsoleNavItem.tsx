import type { JSX } from "react";
import { SidebarItem } from "../../components/components/SidebarItem.tsx";
import type { IConsoleNavItemProps } from "../interfaces/IConsoleNavItemProps.ts";

/**
 * An item of the example console's sidebar that opens a page.
 *
 * @param props See {@link IConsoleNavItemProps}.
 * @returns The sidebar item, marked active while its page is open.
 */
export function ConsoleNavItem({
  page,
  target,
  icon,
  count,
  canBeActive = true,
  children,
  onNavigate,
}: IConsoleNavItemProps): JSX.Element {
  const isCurrent = page === target || (target === "servers" && page === "server");

  function handleClick(): void {
    onNavigate(target);
  }

  return (
    <SidebarItem icon={icon} count={count} isActive={canBeActive && isCurrent} onClick={handleClick}>
      {children}
    </SidebarItem>
  );
}
