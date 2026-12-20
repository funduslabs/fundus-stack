import { useCustomerModule } from "@fundusstack/platform-sdk/react";
import { Skeleton } from "@fundusstack/ui";
import type { JSX } from "react";
import type { ICustomerModuleDetailProps } from "../interfaces/ICustomerModuleDetailProps.ts";
import { CustomerModuleFailure } from "./CustomerModuleFailure.tsx";
import { CustomerModuleOverview } from "./CustomerModuleOverview.tsx";
import { CustomerModuleSettings } from "./CustomerModuleSettings.tsx";
import { CustomerModuleShell } from "./CustomerModuleShell.tsx";
import { ModuleCheckResult } from "./ModuleCheckResult.tsx";
import { ModuleTrustNotice } from "./ModuleTrustNotice.tsx";
import { RemoveCustomerModuleButton } from "./RemoveCustomerModuleButton.tsx";
import { ToggleCustomerModuleButton } from "./ToggleCustomerModuleButton.tsx";

/**
 * One customer module by its id: loading, missing, failed, or its
 * overview, settings and actions.
 *
 * @param props The id of the module.
 * @returns The page.
 */
export function CustomerModuleDetail({ id }: ICustomerModuleDetailProps): JSX.Element {
  const module = useCustomerModule(id);
  if (module.isError)
    return <CustomerModuleFailure error={module.error} onRetry={() => void module.refetch()} />;
  if (module.data === undefined) {
    return (
      <CustomerModuleShell title={<Skeleton className="h-7 w-64" />}>
        <Skeleton className="h-40 w-full" />
      </CustomerModuleShell>
    );
  }
  const actions = (
    <>
      <ToggleCustomerModuleButton module={module.data} />
      <RemoveCustomerModuleButton module={module.data} />
    </>
  );
  return (
    <CustomerModuleShell title={module.data.name ?? module.data.slug} actions={actions}>
      <CustomerModuleOverview module={module.data} />
      <ModuleCheckResult module={module.data} />
      <ModuleTrustNotice />
      <CustomerModuleSettings key={module.data.etag} module={module.data} />
    </CustomerModuleShell>
  );
}
