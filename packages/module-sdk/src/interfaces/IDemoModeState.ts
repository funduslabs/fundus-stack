/**
 * What a page knows about the demo mode of its tenant, read once with the
 * session: `inactive` for every tenant that is no demo, `active` with the
 * features that are off, or `unknown` when the platform did not say.
 */
export type IDemoModeState =
  | { readonly status: "inactive" }
  | {
      readonly status: "active";
      /** The features that are off, `<slug>.<name>`. */
      readonly offFeatures: readonly string[];
      /** Where people ask about a feature that is off; absent when the installation names no address. */
      readonly contactUrl?: string | undefined;
      /** Whether the installation wants to know when somebody opens `contactUrl`; it does not by default. */
      readonly isContactReported?: boolean | undefined;
    }
  | { readonly status: "unknown" };
