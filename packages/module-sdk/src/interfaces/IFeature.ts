/**
 * Whether a feature is available, as `useFeature` returns it:
 * - `on`: show it.
 * - `off`: the tenant is a demo in which the feature is off; show
 *   `FeatureOffInDemo` of `@fundusstack/ui` in its place.
 * - `unknown`: the platform did not say; show the feature. The service refuses
 *   it itself as long as the platform does not say it (`demo_mode_unknown`).
 */
export type IFeature =
  | { readonly status: "on" }
  | {
      readonly status: "off";
      /** The address for "Talk to us"; absent when the installation names none. */
      readonly contactUrl?: string | undefined;
    }
  | { readonly status: "unknown" };
