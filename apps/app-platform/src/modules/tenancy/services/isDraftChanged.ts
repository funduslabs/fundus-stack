import { draftOf } from "./draftOf.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsDraft } from "../interfaces/IOrganizationSettingsDraft.ts";

/**
 * Whether saving `draft` would change the organisation.
 *
 * @param draft The draft, its name trimmed.
 * @param attributes The organisation as read.
 * @returns `true` if a setting differs.
 */
export function isDraftChanged(
  draft: IOrganizationSettingsDraft,
  attributes: IOrganizationAttributes,
): boolean {
  const read = draftOf(attributes);
  return (
    draft.name !== read.name ||
    draft.defaultLocale !== read.defaultLocale ||
    draft.isMfaRequired !== read.isMfaRequired ||
    draft.isSsoEnforced !== read.isSsoEnforced ||
    draft.isJustInTimeProvisioningEnabled !== read.isJustInTimeProvisioningEnabled
  );
}
