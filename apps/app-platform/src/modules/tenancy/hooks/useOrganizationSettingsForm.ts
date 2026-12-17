import { toast } from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { draftOf } from "../services/draftOf.ts";
import { useTenancyText } from "./useTenancyText.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsDraft } from "../interfaces/IOrganizationSettingsDraft.ts";
import type { IOrganizationSettingsForm } from "../interfaces/IOrganizationSettingsForm.ts";
import { isDraftChanged } from "../services/isDraftChanged.ts";
import { ORGANIZATION_API_PATH } from "../constants/ORGANIZATION_API_PATH.ts";
import { organizationPatchOf } from "../services/organizationPatchOf.ts";

/**
 * The form of the organisation's settings, started from the organisation
 * as read. Saving sends its `ETag` (`If-Match`); the answer replaces the
 * read organisation, a refusal is shown in a toast and reads it again.
 *
 * @param organization The organisation as read, with its `ETag`.
 * @returns The draft and what changes and saves it.
 */
export function useOrganizationSettingsForm(
  organization: IReadDocument<IOrganizationAttributes>,
): IOrganizationSettingsForm {
  const { i18n, fetch } = useHost();
  const t = useTenancyText();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  const { attributes } = organization.data;
  const [draft, setDraft] = useState(() => draftOf(attributes));
  const save = useMutation({
    mutationFn: (values: IOrganizationSettingsDraft) =>
      writeDocument<IOrganizationAttributes>(fetch, {
        method: "PATCH",
        path: ORGANIZATION_API_PATH,
        body: organizationPatchOf(organization.data.id, values),
        etag: organization.etag,
      }),
    onSuccess: (saved) => {
      toast(t("saved"), { variant: "success" });
      if (saved !== undefined) queryClient.setQueryData(key("organization"), saved);
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      await queryClient.invalidateQueries({ queryKey: key("organization") });
    },
  });
  const trimmed = { ...draft, name: draft.name.trim() };
  const isNameMissing = trimmed.name === "";
  function submit(event: FormEvent): void {
    event.preventDefault();
    save.mutate(trimmed);
  }
  const canSave = isDraftChanged(trimmed, attributes) && !isNameMissing && !save.isPending;
  return { draft, isNameMissing, canSave, change: setDraft, submit };
}
