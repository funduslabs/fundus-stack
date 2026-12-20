import { type FormEvent, useState } from "react";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsForm } from "../interfaces/IOrganizationSettingsForm.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { draftOf } from "../services/draftOf.ts";
import { isDraftChanged } from "../services/isDraftChanged.ts";
import { lockoutOf } from "../services/lockoutOf.ts";
import { useHasBreakGlassUser } from "./useHasBreakGlassUser.ts";
import { useSaveOrganizationSettings } from "./useSaveOrganizationSettings.ts";

/**
 * The form of the organisation's settings, started from the organisation
 * as read, and its save with `useSaveOrganizationSettings`. Choosing to
 * enforce single sign-on reads whether an active break-glass user exists,
 * so the form warns before the platform refuses it.
 *
 * @param organization The organisation as read, with its `ETag`.
 * @returns The draft and what changes and saves it.
 */
export function useOrganizationSettingsForm(
  organization: IReadDocument<IOrganizationAttributes>,
): IOrganizationSettingsForm {
  const { i18n } = useHost();
  const { attributes } = organization.data;
  const [draft, setDraft] = useState(() => draftOf(attributes));
  const save = useSaveOrganizationSettings(organization);
  const trimmed = { ...draft, name: draft.name.trim() };
  const isNameMissing = trimmed.name === "";
  const isEnforcing = draft.isSsoEnforced && !draftOf(attributes).isSsoEnforced;
  const hasBreakGlassUser = useHasBreakGlassUser(isEnforcing);
  const lockout = draft.isSsoEnforced ? lockoutOf(save.error) : undefined;
  function submit(event: FormEvent): void {
    event.preventDefault();
    save.mutate(trimmed);
  }
  const canSave = isDraftChanged(trimmed, attributes) && !isNameMissing && !save.isPending;
  return {
    draft,
    isNameMissing,
    canSave,
    isBreakGlassMissing: isEnforcing && hasBreakGlassUser.data === false,
    ssoRefusal: lockout === undefined ? undefined : errorText(i18n, lockout),
    change: setDraft,
    submit,
  };
}
