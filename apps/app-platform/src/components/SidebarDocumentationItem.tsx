import { SidebarItem } from "@fundusstack/module-sdk/components";
import { BookOpen, ExternalLink } from "lucide-react";
import type { JSX } from "react";
import { DOCUMENTATION_URL } from "../constants/DOCUMENTATION_URL.ts";
import { useHost } from "../hooks/useHost.ts";

/**
 * The link to the documentation in the sidebar, which opens in a new tab.
 *
 * @returns The entry.
 */
export function SidebarDocumentationItem(): JSX.Element {
  const { i18n } = useHost();
  return (
    <SidebarItem
      href={DOCUMENTATION_URL}
      target="_blank"
      rel="noopener noreferrer"
      icon={<BookOpen aria-hidden="true" />}
      count={<ExternalLink aria-hidden="true" className="size-3.5!" />}
    >
      {i18n.fixed("shell.documentation")}
    </SidebarItem>
  );
}
