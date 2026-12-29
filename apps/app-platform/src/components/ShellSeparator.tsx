import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";

/**
 * What stands between the organization menu and the product switcher.
 *
 * @returns The character, hidden from assistive technology.
 */
export function ShellSeparator(): JSX.Element {
  const { i18n } = useHost();
  return (
    <span aria-hidden="true" className="text-fg-subtle">
      {i18n.fixed("shell.separator")}
    </span>
  );
}
