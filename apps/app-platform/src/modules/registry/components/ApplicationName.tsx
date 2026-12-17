import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IApplicationNameProps } from "../interfaces/IApplicationNameProps.ts";
import { redirectHostsOf } from "../services/redirectHostsOf.ts";

/**
 * The name of an application with its client id and the hosts it
 * redirects to, which tell look-alike applications apart.
 *
 * @param props The application.
 * @returns The cell's content.
 */
export function ApplicationName({ application }: IApplicationNameProps): JSX.Element {
  const { i18n } = useHost();
  const hosts = redirectHostsOf(application);
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium">{application.clientName ?? application.id}</span>
      <span className="truncate font-mono text-xs text-fg-muted">{application.id}</span>
      {hosts.length > 0 && (
        <span className="truncate text-xs text-fg-muted">
          {i18n.t("applications.redirectsTo", { hosts: hosts.join(", ") })}
        </span>
      )}
    </div>
  );
}
