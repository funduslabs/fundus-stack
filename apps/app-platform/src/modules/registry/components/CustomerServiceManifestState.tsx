import type { JSX } from "react";
import type { ICustomerServiceManifestStateProps } from "../interfaces/ICustomerServiceManifestStateProps.ts";
import { CustomerServiceManifestBadge } from "./CustomerServiceManifestBadge.tsx";
import { StatusReason } from "./StatusReason.tsx";

/**
 * The state of a customer service's manifest and, when it is invalid or
 * cannot be fetched, the platform's reason.
 *
 * @param props The service.
 * @returns The state.
 */
export function CustomerServiceManifestState({ service }: ICustomerServiceManifestStateProps): JSX.Element {
  return (
    <span className="flex flex-col items-start gap-1">
      <CustomerServiceManifestBadge state={service.manifestState} />
      {typeof service.manifestReason === "string" && (
        <span className="text-sm text-fg-muted">
          <StatusReason reason={service.manifestReason} />
        </span>
      )}
    </span>
  );
}
