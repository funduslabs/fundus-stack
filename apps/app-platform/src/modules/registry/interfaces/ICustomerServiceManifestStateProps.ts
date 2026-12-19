import type { ICustomerService } from "@fundusstack/platform-sdk";

/** Props of `CustomerServiceManifestState`. */
export interface ICustomerServiceManifestStateProps {
  /** The service with its manifest state and reason. */
  readonly service: Pick<ICustomerService, "manifestState" | "manifestReason">;
}
