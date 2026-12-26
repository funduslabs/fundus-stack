import { Code } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IEventTypeListProps } from "../interfaces/IEventTypeListProps.ts";

/**
 * The event types of a subscription, each as code.
 *
 * @param props The event types.
 * @returns The list.
 */
export function EventTypeList({ eventTypes }: IEventTypeListProps): JSX.Element {
  return (
    <span className="flex flex-wrap gap-1">
      {(eventTypes ?? []).map((eventType) => (
        <Code key={eventType}>{eventType}</Code>
      ))}
    </span>
  );
}
