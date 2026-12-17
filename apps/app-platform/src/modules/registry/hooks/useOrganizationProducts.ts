import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";
import { readOrganizationProducts } from "../services/readOrganizationProducts.ts";

/**
 * Every product of the installation the user may see and whether it is
 * enabled for the organization.
 *
 * @returns The query; it fails with the error of the first page that could not be read.
 */
export function useOrganizationProducts(): UseQueryResult<readonly IOrganizationProduct[]> {
  const { fetch } = useHost();
  const { tenantId, principalId } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey({ tenantId, principalId }, "products", "organization"),
    queryFn: async ({ signal }) => {
      const products = await readOrganizationProducts(fetch, signal);
      if (!products.isOk) throw products.error;
      return products.value;
    },
  });
}
