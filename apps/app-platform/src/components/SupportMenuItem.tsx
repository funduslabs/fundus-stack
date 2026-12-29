import { DropdownMenuItem } from "@fundusstack/module-sdk/components";
import { useSupportTarget } from "@fundusstack/module-sdk/host";
import { MessageSquare } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ISupportMenuItemProps } from "../interfaces/ISupportMenuItemProps.ts";

/**
 * The help in the user menu: the dialog of a module, else a link to the
 * contact address of the installation, else nothing.
 *
 * @param props See {@link ISupportMenuItemProps}.
 * @returns The item, or `null` without help.
 */
export function SupportMenuItem({ onSelect }: ISupportMenuItemProps): JSX.Element | null {
  const { i18n } = useHost();
  const target = useSupportTarget();
  if (target.kind === "none") return null;
  const content = (
    <>
      <MessageSquare aria-hidden="true" /> {i18n.fixed("support.title")}
    </>
  );
  if (target.kind === "module") return <DropdownMenuItem onSelect={onSelect}>{content}</DropdownMenuItem>;
  return (
    <DropdownMenuItem asChild>
      <a href={target.url} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    </DropdownMenuItem>
  );
}
