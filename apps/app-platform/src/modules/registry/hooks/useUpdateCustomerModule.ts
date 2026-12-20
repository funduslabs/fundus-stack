import type { IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import type { IUpdateCustomerModuleMutationArgs } from "../interfaces/IUpdateCustomerModuleMutationArgs.ts";
import { useInvalidateCustomerModules } from "./useInvalidateCustomerModules.ts";

/**
 * Changes a customer module with `If-Match` (`PATCH /organization/customer-modules/{id}`):
 * its name, description, URL or status. Reads the modules again after it
 * settled, also after a `412`, so the page shows the current state.
 *
 * @returns The mutation, which returns the changed module.
 */
export function useUpdateCustomerModule(): UseMutationResult<
  IVersionedCustomerModule,
  Error,
  IUpdateCustomerModuleMutationArgs
> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateCustomerModules();
  return useMutation({
    mutationFn: async ({ id, changes }) => valueOrThrow(await client.customerModules.update(id, changes)),
    onSettled: () => invalidate(),
  });
}
