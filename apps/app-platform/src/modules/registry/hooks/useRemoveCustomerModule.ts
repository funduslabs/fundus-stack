import type { IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useInvalidateCustomerModules } from "./useInvalidateCustomerModules.ts";

/**
 * Removes a customer module with `If-Match` (`DELETE /organization/customer-modules/{id}`).
 *
 * @param onError Reports a failure.
 * @returns The mutation.
 */
export function useRemoveCustomerModule(
  onError: (error: Error) => void,
): UseMutationResult<void, Error, Pick<IVersionedCustomerModule, "id" | "etag">> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerModules();
  return useMutation({
    mutationFn: async ({ id, etag }) => valueOrThrow(await client.customerModules.delete(id, { etag })),
    // Not awaited: the page of the removed module, read again, is gone, and the list need not wait for it.
    onSuccess: () => void invalidate(),
    onError,
  });
}
