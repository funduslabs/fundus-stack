import { useQuery } from "@tanstack/react-query";
import type { IModuleCheckState } from "../interfaces/IModuleCheckState.ts";
import { useModuleCheckKey } from "./useModuleCheckKey.ts";

/**
 * The latest checks of a customer module on this page, as
 * `useCheckCustomerModule` keeps them; nothing is read from the platform.
 *
 * @param id The id of the module.
 * @returns How far its checks got, or `undefined` before any ran.
 */
export function useModuleCheckState(id: string): IModuleCheckState | undefined {
  const keyOf = useModuleCheckKey();
  const { data } = useQuery<IModuleCheckState | null>({
    queryKey: keyOf(id),
    // Only `useCheckCustomerModule` writes it; the query never fetches.
    queryFn: () => null,
    enabled: false,
    staleTime: Number.POSITIVE_INFINITY,
  });
  return data ?? undefined;
}
