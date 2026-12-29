import type { IUsageFlow } from "@fundusstack/module-sdk";
import type { ICreateCustomerModuleArgs, IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useInvalidateCustomerModules } from "./useInvalidateCustomerModules.ts";

/**
 * Registers a customer module (`POST /organization/customer-modules`).
 *
 * @param flow Reports how the registration went.
 * @returns The mutation, which returns the registered module.
 */
export function useRegisterCustomerModule(
  flow: IUsageFlow,
): UseMutationResult<IVersionedCustomerModule, Error, ICreateCustomerModuleArgs> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerModules();
  return useMutation({
    mutationFn: flow.track(async (input: ICreateCustomerModuleArgs) =>
      valueOrThrow(await client.customerModules.create(input)),
    ),
    onSuccess: () => invalidate(),
  });
}
