import type { IUsageFlow } from "@fundusstack/module-sdk";
import type { ICreateCustomerServiceArgs, IVersionedCustomerService } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useInvalidateCustomerServices } from "./useInvalidateCustomerServices.ts";

/**
 * Registers a customer service (`POST /organization/customer-services`).
 *
 * @param flow Reports how the registration went.
 * @returns The mutation, which returns the registered service.
 */
export function useRegisterCustomerService(
  flow: IUsageFlow,
): UseMutationResult<IVersionedCustomerService, Error, ICreateCustomerServiceArgs> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerServices();
  return useMutation({
    mutationFn: flow.track(async (input: ICreateCustomerServiceArgs) =>
      valueOrThrow(await client.customerServices.create(input)),
    ),
    onSuccess: () => invalidate(),
  });
}
