import type { IOrganizationSettingsDraft } from "../interfaces/IOrganizationSettingsDraft.ts";

/**
 * The JSON:API document of `PATCH /organization` that saves `draft`.
 *
 * @param id The organisation's id.
 * @param draft The draft, its name trimmed.
 * @returns The document.
 */
export function organizationPatchOf(id: string, draft: IOrganizationSettingsDraft): unknown {
  return {
    data: {
      type: "organizations",
      id,
      attributes: {
        name: draft.name,
        defaultLocale: draft.defaultLocale,
        settings: {
          security: {
            isMfaRequired: draft.isMfaRequired,
            isSsoEnforced: draft.isSsoEnforced,
            isJustInTimeProvisioningEnabled: draft.isJustInTimeProvisioningEnabled,
          },
        },
      },
    },
  };
}
