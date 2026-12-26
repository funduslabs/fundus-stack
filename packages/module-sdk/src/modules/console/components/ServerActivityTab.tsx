import type { JSX } from "react";
import { Card, CardContent } from "../../components/components/Card.tsx";
import { Timeline } from "../../components/components/Timeline.tsx";
import { useServerActivity } from "../hooks/useServerActivity.tsx";
import type { IServerActivityTabProps } from "../interfaces/IServerActivityTabProps.ts";

/**
 * The activity tab of a server's page in the example console.
 *
 * @param props See {@link IServerActivityTabProps}.
 * @returns The timeline of the server's recent events.
 */
export function ServerActivityTab({ server }: IServerActivityTabProps): JSX.Element {
  const items = useServerActivity(server);
  return (
    <Card>
      <CardContent className="py-5">
        <Timeline items={items} />
      </CardContent>
    </Card>
  );
}
