import { type FormEvent, useState } from "react";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsForm } from "../interfaces/IOrganizationSettingsForm.ts";
import { draftOf } from "../services/draftOf.ts";
import { isDraftChanged } from "../services/isDraftChanged.ts";
import { useSaveOrganizationSettings } from "./useSaveOrganizationSettings.ts";

/**
 * The form of the organisation's settings, started from the organisation
 * as read, and its save with `useSaveOrganizationSettings`.
 *
 * @param organization The organisation as read, with its `ETag`.
 * @returns The draft and what changes and saves it.
 */
export function useOrganizationSettingsForm(
  organization: IReadDocument<IOrganizationAttributes>,
): IOrganizationSettingsForm {
  const { attributes } = organization.data;
  const [draft, setDraft] = useState(() => draftOf(attributes));
  const save = useSaveOrganizationSettings(organization);
  const trimmed = { ...draft, name: draft.name.trim() };
  const isNameMissing = trimmed.name === "";
  function submit(event: FormEvent): void {
    event.preventDefault();
    save.mutate(trimmed);
  }
  const canSave = isDraftChanged(trimmed, attributes) && !isNameMissing && !save.isPending;
  return { draft, isNameMissing, canSave, change: setDraft, submit };
}
