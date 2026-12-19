import { useCustomerService } from "@fundusstack/platform-sdk/react";
import { Skeleton } from "@fundusstack/ui";
import type { JSX } from "react";
import type { ICustomerServiceDetailProps } from "../interfaces/ICustomerServiceDetailProps.ts";
import { CustomerServiceFailure } from "./CustomerServiceFailure.tsx";
import { CustomerServiceManifestSection } from "./CustomerServiceManifestSection.tsx";
import { CustomerServiceOverview } from "./CustomerServiceOverview.tsx";
import { CustomerServiceSettings } from "./CustomerServiceSettings.tsx";
import { CustomerServiceShell } from "./CustomerServiceShell.tsx";
import { RemoveCustomerServiceButton } from "./RemoveCustomerServiceButton.tsx";
import { ToggleCustomerServiceButton } from "./ToggleCustomerServiceButton.tsx";

/**
 * One customer service by its id: loading, missing, failed, or its
 * overview, manifest, settings and actions.
 *
 * @param props The id of the service.
 * @returns The page.
 */
export function CustomerServiceDetail({ id }: ICustomerServiceDetailProps): JSX.Element {
  const service = useCustomerService(id);
  if (service.isError)
    return <CustomerServiceFailure error={service.error} onRetry={() => void service.refetch()} />;
  if (service.data === undefined) {
    return (
      <CustomerServiceShell title={<Skeleton className="h-7 w-64" />}>
        <Skeleton className="h-40 w-full" />
      </CustomerServiceShell>
    );
  }
  const actions = (
    <>
      <ToggleCustomerServiceButton service={service.data} />
      <RemoveCustomerServiceButton service={service.data} />
    </>
  );
  return (
    <CustomerServiceShell title={service.data.name ?? service.data.slug} actions={actions}>
      <CustomerServiceOverview service={service.data} />
      <CustomerServiceManifestSection service={service.data} />
      <CustomerServiceSettings key={service.data.etag} service={service.data} />
    </CustomerServiceShell>
  );
}
