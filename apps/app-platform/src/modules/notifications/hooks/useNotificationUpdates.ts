import { useEffect } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import { NOTIFICATION_CREATED } from "../constants/NOTIFICATION_CREATED.ts";
import { useInvalidateNotifications } from "./useInvalidateNotifications.ts";

/**
 * Reads the notifications again when the realtime channel announces a new
 * one. The announcement carries only the id and may be lost; the queries
 * also read again whenever the page becomes visible, which is all a page
 * without `EventSource` (jsdom, old browsers) gets.
 */
export function useNotificationUpdates(): void {
  const { events } = useHost();
  const invalidate = useInvalidateNotifications();
  useEffect(() => {
    if (typeof EventSource !== "function") return undefined;
    return events.subscribe(NOTIFICATION_CREATED, () => void invalidate());
  }, [events, invalidate]);
}
