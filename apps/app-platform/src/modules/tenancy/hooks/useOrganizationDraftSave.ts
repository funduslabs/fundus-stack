import { type FormEvent, useRef } from "react";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationDraftSave } from "../interfaces/IOrganizationDraftSave.ts";
import type { IOrganizationSettingsDraft } from "../interfaces/IOrganizationSettingsDraft.ts";
import { useSaveOrganizationSettings } from "./useSaveOrganizationSettings.ts";

/**
 * Saves the draft of the organisation's settings, from its form or when the user leaves the page.
 *
 * @param organization The organisation as read, with its `ETag`.
 * @param draft The draft, its name trimmed.
 * @returns The save and its state.
 */
export function useOrganizationDraftSave(
  organization: IReadDocument<IOrganizationAttributes>,
  draft: IOrganizationSettingsDraft,
): IOrganizationDraftSave {
  const element = useRef<HTMLFormElement>(null);
  const write = useSaveOrganizationSettings(organization);
  // The mutation says itself why it was refused.
  function saveDraft(): Promise<boolean> {
    return write.mutateAsync(draft).then(
      () => true,
      () => false,
    );
  }
  function submit(event: FormEvent): void {
    event.preventDefault();
    if (draft.name !== "" && !write.isPending) void saveDraft();
  }
  function save(): Promise<boolean> {
    if (draft.name !== "") return saveDraft();
    // Leaving the page saves without the form: submit it, so that it says what is missing.
    element.current?.requestSubmit();
    return Promise.resolve(false);
  }
  return { element, isSaving: write.isPending, error: write.error, submit, save, reset: write.reset };
}
