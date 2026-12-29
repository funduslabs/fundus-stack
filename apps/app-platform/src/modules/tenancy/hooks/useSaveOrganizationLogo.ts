import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { ORGANIZATION_LOGO_API_PATH } from "../../../constants/ORGANIZATION_LOGO_API_PATH.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationLogo } from "../../../hooks/useOrganizationLogo.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IOrganizationLogoAttributes } from "../../../interfaces/IOrganizationLogoAttributes.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { useTenancyText } from "./useTenancyText.ts";

/**
 * Sets the logo to a file in base64, or removes it with `null`, with the
 * `ETag` read (`PATCH /organization/logo` with `If-Match`). The answer
 * replaces the logo read, so the navigation shows it at once; a refusal reads
 * it again, in case somebody else changed it.
 *
 * @returns The mutation.
 */
export function useSaveOrganizationLogo(): UseMutationResult<
  IReadDocument<IOrganizationLogoAttributes> | undefined,
  Error,
  string | null
> {
  const { fetch, session } = useHost();
  const t = useTenancyText();
  const logo = useOrganizationLogo();
  const queryClient = useQueryClient();
  const queryKey = useScopedQueryKey()("organizationLogo");
  return useMutation({
    mutationFn: (image: string | null) =>
      writeDocument<IOrganizationLogoAttributes>(fetch, {
        method: "PATCH",
        path: ORGANIZATION_LOGO_API_PATH,
        body: { data: { type: "logos", id: session.tenant.id, attributes: { image } } },
        etag: logo.data?.etag,
      }),
    onSuccess: (saved, image) => {
      if (saved !== undefined) queryClient.setQueryData(queryKey, saved);
      toast(t.fixed(image === null ? "logoRemoved" : "logoSaved"), { variant: "success" });
    },
    onError: () => queryClient.invalidateQueries({ queryKey }),
  });
}
