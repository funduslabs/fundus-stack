import { EmptyState } from "@fundusstack/ui";
import { AppWindow } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * That the user allowed no application yet, and how one appears.
 *
 * @returns The empty state.
 */
export function MyApplicationsEmpty(): JSX.Element {
  const { i18n } = useHost();
  return (
    <EmptyState
      icon={<AppWindow />}
      title={i18n.t("myApplications.empty")}
      description={i18n.t("myApplications.emptyDescription")}
    />
  );
}
