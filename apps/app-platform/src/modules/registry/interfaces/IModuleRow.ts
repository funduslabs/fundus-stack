import type { ICustomerModule } from "@fundusstack/platform-sdk";
import type { IModuleRowState } from "./IModuleRowState.ts";

/** A row of the administration of modules. */
export interface IModuleRow {
  /** The slug of the module. */
  readonly slug: string;
  /** The name of its registration. */
  readonly name: string;
  /** `installation` for a product or extension, `tenant` for a customer module. */
  readonly source: "installation" | "tenant";
  /** The registration of a customer module, which its page changes. */
  readonly customerModule?: ICustomerModule;
  /** The version of its configuration, once this page loaded it. */
  readonly version?: string;
  /** Its state. */
  readonly state: IModuleRowState;
  /** Why it is unavailable or defective, in English, as the host found it. */
  readonly reason?: string;
}
