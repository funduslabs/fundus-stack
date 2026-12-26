import type { JSX } from "react";
import type { IServerOverviewTabProps } from "../interfaces/IServerOverviewTabProps.ts";
import { ServerConfigurationCard } from "./ServerConfigurationCard.tsx";
import { ServerConnectionCard } from "./ServerConnectionCard.tsx";
import { ServerUsageCard } from "./ServerUsageCard.tsx";

/**
 * The overview tab of a server's page in the example console.
 *
 * @param props See {@link IServerOverviewTabProps}.
 * @returns The server's connection, usage and configuration.
 */
export function ServerOverviewTab({ server }: IServerOverviewTabProps): JSX.Element {
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ServerConnectionCard server={server} />
        <ServerUsageCard />
      </div>
      <ServerConfigurationCard server={server} />
    </>
  );
}
