import type { ServiceAccount } from "@fundusstack/platform-sdk";
import type { IAccessSlotProps } from "./IAccessSlotProps.ts";
import type { IServiceAccountProps } from "./IServiceAccountProps.ts";

/** Props of `ServiceAccountDetails`. */
export interface IServiceAccountDetailsProps extends IServiceAccountProps, IAccessSlotProps<ServiceAccount> {}
