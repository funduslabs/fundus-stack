import { EmptyState } from "@fundusstack/ui";
import { AppWindow } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IApplicationsEmptyProps } from "../interfaces/IApplicationsEmptyProps.ts";

/**
 * What the table shows without rows: that no application matches the
 * filter, or that none registered yet.
 *
 * @param props Whether a filter is set.
 * @returns The empty state.
 */
export function ApplicationsEmpty({ isFiltered }: IApplicationsEmptyProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <EmptyState
      icon={<AppWindow />}
      title={i18n.t(isFiltered ? "applications.noMatch" : "applications.empty")}
      description={isFiltered ? undefined : i18n.t("applications.emptyDescription")}
    />
  );
}
