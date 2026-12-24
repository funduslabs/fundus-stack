import type { JSX } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import type { ISecretOverviewProps } from "../interfaces/ISecretOverviewProps.ts";
import { SecretActions } from "./SecretActions.tsx";
import { SecretFacts } from "./SecretFacts.tsx";
import { SecretShell } from "./SecretShell.tsx";
import { SecretUsage } from "./SecretUsage.tsx";
import { SecretValue } from "./SecretValue.tsx";

/**
 * The page of a secret: its facts, its value on demand, the services that
 * use it, and what the user may change.
 *
 * @param props The secret and when it was read.
 * @returns The page.
 */
export function SecretOverview({ detail, retrievedAt }: ISecretOverviewProps): JSX.Element {
  return (
    <SecretShell path={detail.path} title={detail.name} actions={<SecretActions detail={detail} />}>
      {detail.entryPath === undefined && detail.rights.includes("write") && (
        <FeatureOffNotice feature={PLATFORM_FEATURES.storeSecrets} />
      )}
      <div className="flex flex-col gap-8">
        <SecretFacts detail={detail} retrievedAt={retrievedAt} />
        <SecretValue detail={detail} />
        <SecretUsage detail={detail} />
      </div>
    </SecretShell>
  );
}
