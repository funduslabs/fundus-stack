import { useRouter, useRouterState } from "@tanstack/react-router";
import { isRecordablePage } from "../services/isRecordablePage.ts";
import { useHost } from "./useHost.ts";

/**
 * Whether the page on the screen may be recorded. While the next page loads,
 * the answer is still the one of the page that shows.
 *
 * @returns Whether it may.
 */
export function useIsRecordablePage(): boolean {
  const { modules } = useHost();
  const { routesById } = useRouter();
  const ids = useRouterState({ select: ({ matches }) => matches.map(({ routeId }) => routeId).join("\n") });
  const routes = Object.entries<(typeof routesById)[keyof typeof routesById]>(routesById);
  return isRecordablePage({
    routes: ids.split("\n").flatMap((id) => routes.find(([key]) => key === id)?.[1] ?? []),
    modules,
  });
}
