import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { ICertificateAuthority } from "../interfaces/ICertificateAuthority.ts";
import { platformQueryKey } from "../services/platformQueryKey.ts";
import { valueOrThrow } from "../services/valueOrThrow.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/**
 * The certificate of the organisation's authority (`GET /organization/certificate-authority`),
 * which the servers of its customer services and customer modules trust.
 *
 * @returns The query of the authority.
 */
export function useCertificateAuthority(): UseQueryResult<ICertificateAuthority> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "certificateAuthority", "get"),
    queryFn: async ({ signal }) => valueOrThrow(await client.certificateAuthority.get({ signal })),
  });
}
