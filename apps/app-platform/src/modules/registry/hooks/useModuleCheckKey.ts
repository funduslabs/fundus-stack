import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";

/**
 * The key under which the page keeps the checks of a customer module: in the
 * query cache of this browser, never read from or sent to the platform.
 *
 * @returns The function that builds the key of a module's checks from its id.
 */
export function useModuleCheckKey(): (id: string) => readonly unknown[] {
  const key = useScopedQueryKey();
  return (id) => key("moduleChecks", id);
}
