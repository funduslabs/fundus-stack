import type { IVersionedCustomerService } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import type { IUpdateCustomerServiceArgs } from "../interfaces/IUpdateCustomerServiceArgs.ts";
import { useInvalidateCustomerServices } from "./useInvalidateCustomerServices.ts";

/**
 * Changes a customer service with `If-Match` (`PATCH /organization/customer-services/{id}`):
 * its name, URL, certificate authority or status. Reads the services again
 * after it settled, also after a `412`, so the page shows the current state.
 *
 * @returns The mutation, which returns the changed service.
 */
export function useUpdateCustomerService(): UseMutationResult<
  IVersionedCustomerService,
  Error,
  IUpdateCustomerServiceArgs
> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerServices();
  return useMutation({
    mutationFn: async ({ id, changes }) => valueOrThrow(await client.customerServices.update(id, changes)),
    onSettled: () => invalidate(),
  });
}
