import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { ORGANIZATION_API_PATH } from "../constants/ORGANIZATION_API_PATH.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsDraft } from "../interfaces/IOrganizationSettingsDraft.ts";
import { lockoutOf } from "../services/lockoutOf.ts";
import { organizationPatchOf } from "../services/organizationPatchOf.ts";
import { useTenancyText } from "./useTenancyText.ts";

/**
 * Saves the organisation's settings with the `ETag` read (`PATCH
 * /organization` with `If-Match`) and says so in a toast. The answer
 * replaces the read organisation; a refusal, a change made meanwhile
 * among them, is shown in a toast and reads the organisation again. A
 * refusal that would lock members out (`lockoutOf`) gets no toast: the
 * form shows it at single sign-on.
 *
 * @param organization The organisation as read, with its `ETag`.
 * @returns The mutation, which takes the draft with its name trimmed.
 */
export function useSaveOrganizationSettings(
  organization: IReadDocument<IOrganizationAttributes>,
): UseMutationResult<IReadDocument<IOrganizationAttributes> | undefined, Error, IOrganizationSettingsDraft> {
  const { i18n, fetch } = useHost();
  const t = useTenancyText();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return useMutation({
    mutationFn: (draft: IOrganizationSettingsDraft) =>
      writeDocument<IOrganizationAttributes>(fetch, {
        method: "PATCH",
        path: ORGANIZATION_API_PATH,
        body: organizationPatchOf(organization.data.id, draft),
        etag: organization.etag,
      }),
    onSuccess: (saved) => {
      toast(t.fixed("saved"), { variant: "success" });
      if (saved !== undefined) queryClient.setQueryData(key("organization"), saved);
    },
    onError: async (error) => {
      if (lockoutOf(error) === undefined) toast(errorText(i18n, error), { variant: "error" });
      await queryClient.invalidateQueries({ queryKey: key("organization") });
    },
  });
}
