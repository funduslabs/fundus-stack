import { useCallback } from "react";
import type { IPublish } from "../interfaces/IPublish.ts";
import { usePlatform } from "../PlatformContext.tsx";
import { usePlatformRuntime } from "./usePlatformRuntime.ts";

/**
 * Publishes browser events as the calling module. The result is an error
 * for an emitted event of another module and for a server event.
 *
 * ```tsx
 * const publish = usePublish();
 * publish(handoffOpenRequested, { handoffId });
 * ```
 * @returns `publish(event, payload)`.
 */
export function usePublish(): IPublish {
  const { bus } = usePlatformRuntime();
  const publisher = usePlatform().module.slug;
  return useCallback<IPublish>((event, payload) => bus.publish(publisher, event, payload), [bus, publisher]);
}
