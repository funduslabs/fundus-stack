import type { IVersionedCustomerService } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useInvalidateCustomerServices } from "./useInvalidateCustomerServices.ts";

/**
 * Removes a customer service with `If-Match` (`DELETE /organization/customer-services/{id}`).
 *
 * @param onError Reports a failure.
 * @returns The mutation.
 */
export function useRemoveCustomerService(
  onError: (error: Error) => void,
): UseMutationResult<void, Error, Pick<IVersionedCustomerService, "id" | "etag">> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerServices();
  return useMutation({
    mutationFn: async ({ id, etag }) => valueOrThrow(await client.customerServices.delete(id, { etag })),
    // Not awaited: the page of the removed service, read again, is gone, and the list need not wait for it.
    onSuccess: () => void invalidate(),
    onError,
  });
}
