import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { type JSX, useRef, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useIdentityProviderTest } from "../hooks/useIdentityProviderTest.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderOverviewProps } from "../interfaces/IIdentityProviderOverviewProps.ts";
import { IdentityProviderActions } from "./IdentityProviderActions.tsx";
import { IdentityProviderDialog } from "./IdentityProviderDialog.tsx";
import { IdentityProviderShell } from "./IdentityProviderShell.tsx";
import { IdentityProviderSummary } from "./IdentityProviderSummary.tsx";
import { IdentityProviderTestButton } from "./IdentityProviderTestButton.tsx";
import { IdentityProviderTestResult } from "./IdentityProviderTestResult.tsx";

/**
 * A provider as read: its actions, its summary, the result of its last
 * test on this page and the form that changes it.
 *
 * @param props The provider.
 * @returns The page.
 */
export function IdentityProviderOverview({ provider }: IIdentityProviderOverviewProps): JSX.Element {
  const t = useIdentityProvidersText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectIdentityProviders);
  const { test, run } = useIdentityProviderTest(provider.id);
  const [isEditing, setIsEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const handleSaved = (_saved: IVersionedIdentityProvider): void => {
    setIsEditing(false);
    toast(t("saved"), { variant: "success" });
  };
  const actions = (
    <div className="flex flex-wrap gap-2">
      {!isOff && <IdentityProviderTestButton isTesting={test.isPending} onTest={run} />}
      <IdentityProviderActions
        provider={provider}
        editButton={editButton}
        onEdit={() => setIsEditing(true)}
      />
    </div>
  );
  return (
    <IdentityProviderShell
      current={provider.name ?? provider.id}
      title={provider.name}
      description={provider.issuer}
      actions={actions}
    >
      <FeatureOffNotice feature={PLATFORM_FEATURES.connectIdentityProviders} />
      <IdentityProviderSummary provider={provider} />
      <IdentityProviderTestResult test={test} />
      <IdentityProviderDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        provider={provider}
        returnFocusTo={editButton}
        onSaved={handleSaved}
      />
    </IdentityProviderShell>
  );
}
