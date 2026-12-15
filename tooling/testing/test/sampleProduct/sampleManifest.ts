import type { FundusManifestInput } from "@fundusstack/manifest";

/**
 * The manifest of the sample product `notes`: one declared permission
 * guarding `/admin`, and one SpiceDB definition (with a comment naming base
 * definitions, which the fake platform must not take for the product's).
 */
export const sampleManifest: {
  slug: string;
  name: {
    en: string;
    de: string;
  };
  requiredPlatformVersion: string;
  permissions: {
    name: string;
    title: {
      en: string;
      de: string;
    };
    description: {
      en: string;
      de: string;
    };
  }[];
  schema: string;
  apiRoutes: {
    pathPrefix: string;
    permission: string;
  }[];
} = {
  slug: "notes",
  name: { en: "Notes", de: "Notizen" },
  requiredPlatformVersion: "^0.1",
  permissions: [
    {
      name: "manage",
      title: { en: "Manage notes", de: "Notizen verwalten" },
      description: { en: "Change the settings of notes.", de: "Einstellungen von Notizen ändern." },
    },
  ],
  schema: `
// The platform's definition tenant and user are not part of this fragment.
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account
  relation reader: user:*

  permission view = (owner + reader) & tenant->member
}
`,
  apiRoutes: [{ pathPrefix: "/admin", permission: "manage" }],
} satisfies FundusManifestInput;
