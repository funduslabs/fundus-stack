import type { IFundusManifestSource } from "@fundusstack/platform-sdk/manifest";

/** The features of the sample product that are off in demos. */
export const sampleDemoFeatures = [
  { name: "import_files", title: { en: "Import files", de: "Dateien importieren" } },
] as const;

/**
 * The manifest of the sample product `notes`: one declared permission
 * guarding `/admin` and `/imports`, one feature that is off in demos, and one SpiceDB definition (with a comment naming base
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
  demoFeatures: typeof sampleDemoFeatures;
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
  demoFeatures: sampleDemoFeatures,
} satisfies IFundusManifestSource;
