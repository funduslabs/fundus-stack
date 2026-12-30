import { useCustomerService } from "@fundusstack/platform-sdk/react";
import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { EditCustomerServiceButton } from "./EditCustomerServiceButton.tsx";
import { CustomerServiceSkeleton } from "./CustomerServiceSkeleton.tsx";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import type { ICustomerServiceDetailProps } from "../interfaces/ICustomerServiceDetailProps.ts";
import { CustomerServiceFailure } from "./CustomerServiceFailure.tsx";
import { CustomerServiceManifestSection } from "./CustomerServiceManifestSection.tsx";
import { CustomerServiceOverview } from "./CustomerServiceOverview.tsx";
import { CustomerServiceShell } from "./CustomerServiceShell.tsx";
import { RemoveCustomerServiceButton } from "./RemoveCustomerServiceButton.tsx";
import { ToggleCustomerServiceButton } from "./ToggleCustomerServiceButton.tsx";

/**
 * One customer service by its id: loading, missing, failed, or its
 * overview, manifest and actions.
 *
 * @param props The id of the service.
 * @returns The page.
 */
export function CustomerServiceDetail({ id }: ICustomerServiceDetailProps): JSX.Element {
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectCustomerServices);
  const service = useCustomerService(id);
  if (service.isError)
    return <CustomerServiceFailure error={service.error} onRetry={() => void service.refetch()} />;
  if (service.data === undefined) {
    return (
      <CustomerServiceShell title={<Skeleton className="h-8 w-56" />}>
        <CustomerServiceSkeleton />
      </CustomerServiceShell>
    );
  }
  const actions = (
    <>
      {!isOff && <EditCustomerServiceButton service={service.data} />}
      {!isOff && <ToggleCustomerServiceButton service={service.data} />}
      <RemoveCustomerServiceButton service={service.data} />
    </>
  );
  return (
    <CustomerServiceShell title={service.data.name ?? service.data.slug} actions={actions}>
      <FeatureOffNotice feature={PLATFORM_FEATURES.connectCustomerServices} />
      <CustomerServiceOverview service={service.data} />
      <CustomerServiceManifestSection service={service.data} />
    </CustomerServiceShell>
  );
}
