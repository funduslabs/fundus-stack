import type { IOrganizationAttributes } from "./IOrganizationAttributes.ts";
import type { IOrganizationSettingsDraft } from "./IOrganizationSettingsDraft.ts";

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
    isMfaRequired: attributes.settings?.security?.mfaRequired ?? false,
  };
}
