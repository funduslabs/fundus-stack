import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import type { IOrganizationSettingsDraft } from "../interfaces/IOrganizationSettingsDraft.ts";

/**
 * The form's start: the settings as read.
 *
 * @param attributes The organisation as read.
 * @returns The draft that changes nothing.
 */
export function draftOf(attributes: IOrganizationAttributes): IOrganizationSettingsDraft {
  return {
    name: attributes.name,
    defaultLocale: attributes.defaultLocale,
    isMfaRequired: attributes.settings?.security?.isMfaRequired ?? false,
    isSsoEnforced: attributes.settings?.security?.isSsoEnforced ?? false,
    isJustInTimeProvisioningEnabled: attributes.settings?.security?.isJustInTimeProvisioningEnabled ?? false,
  };
}
