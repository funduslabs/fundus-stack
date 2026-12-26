import { attempt, type IResult } from "@fundusstack/platform-sdk/core";
import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IVersioned } from "../../../interfaces/IVersioned.ts";
import { readVersioned } from "../../../services/readVersioned.ts";
import type { IApplicationAttributes } from "../interfaces/IApplicationAttributes.ts";
import { applicationPathOf } from "../services/applicationPathOf.ts";

/**
 * Reads an application afresh with its `ETag` (`GET
 * /organization/applications/{id}`), once each time it is called, as a
 * question needs it.
 *
 * @returns The function that reads an application by its client id.
 */
export function useReadApplication(): (
  id: string,
) => Promise<IResult<IVersioned<IApplicationAttributes>, unknown>> {
  const { fetch } = useHost();
  const queryClient = useQueryClient();
  const { tenantId, principalId } = usePlatformClient();
  return (id) =>
    attempt(() =>
      queryClient.fetchQuery({
        queryKey: platformQueryKey({ tenantId, principalId }, "applicationVersions", id),
        queryFn: async () => {
          const read = await readVersioned<IApplicationAttributes>(fetch, applicationPathOf(id));
          if (!read.isOk) throw read.error;
          return read.value;
        },
        staleTime: 0,
        retry: false,
      }),
    );
}
