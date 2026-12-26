import { useFeature } from "@fundusstack/module-sdk";
import { FeatureOffInDemo } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IPlatformFeature } from "../interfaces/IPlatformFeature.ts";

/**
 * What stands in place of the buttons and forms of a feature of the platform
 * that is off in this demo: the explanation and "Talk to us".
 *
 * @param props The name of the feature.
 * @returns The explanation; nothing where the feature is available.
 */
export function FeatureOffNotice({ feature }: IPlatformFeature): JSX.Element | null {
  const { i18n } = useHost();
  const state = useFeature(feature);
  if (state.status !== "off") return null;
  return (
    <FeatureOffInDemo
      variant="inline"
      className="mb-6"
      feature={i18n.t(`demoFeatures.${feature}`)}
      contactUrl={state.contactUrl}
      onContact={state.onContact}
    />
  );
}
