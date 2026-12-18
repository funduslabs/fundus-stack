import type { ICreateCustomerServiceArgs, IVersionedCustomerService } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useInvalidateCustomerServices } from "./useInvalidateCustomerServices.ts";

/**
 * Registers a customer service (`POST /organization/customer-services`).
 *
 * @returns The mutation, which returns the registered service.
 */
export function useRegisterCustomerService(): UseMutationResult<
  IVersionedCustomerService,
  Error,
  ICreateCustomerServiceArgs
> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerServices();
  return useMutation({
    mutationFn: async (input) => valueOrThrow(await client.customerServices.create(input)),
    onSuccess: () => invalidate(),
  });
}
