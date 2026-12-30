import { useState } from "react";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsForm } from "../interfaces/IOrganizationSettingsForm.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { draftOf } from "../services/draftOf.ts";
import { isDraftChanged } from "../services/isDraftChanged.ts";
import { lockoutOf } from "../services/lockoutOf.ts";
import { useHasBreakGlassUser } from "./useHasBreakGlassUser.ts";
import { useOrganizationDraftSave } from "./useOrganizationDraftSave.ts";

/**
 * The form of the organisation's settings, started from the organisation
 * as read, and its save with `useOrganizationDraftSave`. Choosing to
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
  const trimmed = { ...draft, name: draft.name.trim() };
  const save = useOrganizationDraftSave(organization, trimmed);
  const { element, isSaving, submit } = save;
  const isEnforcing = draft.isSsoEnforced && !draftOf(attributes).isSsoEnforced;
  const hasBreakGlassUser = useHasBreakGlassUser(isEnforcing);
  const lockout = draft.isSsoEnforced ? lockoutOf(save.error) : undefined;
  function discard(): void {
    setDraft(draftOf(attributes));
    save.reset();
  }
  return {
    element,
    draft,
    isNameMissing: trimmed.name === "",
    isChanged: isDraftChanged(trimmed, attributes),
    isSaving,
    isBreakGlassMissing: isEnforcing && hasBreakGlassUser.data === false,
    ssoRefusal: lockout === undefined ? undefined : errorText(i18n, lockout),
    change: setDraft,
    submit,
    save: save.save,
    discard,
  };
}
