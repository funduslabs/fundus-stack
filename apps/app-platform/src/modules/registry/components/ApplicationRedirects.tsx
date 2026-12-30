import type { JSX } from "react";
import type { IApplicationRedirectsProps } from "../interfaces/IApplicationRedirectsProps.ts";
import { redirectHostsOf } from "../services/redirectHostsOf.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The hosts an application redirects to, one below the other and never
 * shortened, as they tell look-alike applications apart.
 *
 * @param props The application.
 * @returns The cell's content.
 */
export function ApplicationRedirects({ application }: IApplicationRedirectsProps): JSX.Element {
  const t = useRegistryText();
  const hosts = redirectHostsOf(application);
  if (hosts.length === 0) return <span className="text-fg-muted">{t.fixed("applicationsNoRedirects")}</span>;
  return (
    <span className="flex flex-col">
      {hosts.map((host) => (
        <span key={host} className="break-all">
          {host}
        </span>
      ))}
    </span>
  );
}
