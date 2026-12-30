import type { ICustomerModule } from "@fundusstack/platform-sdk";
import type { IModuleRowState } from "./IModuleRowState.ts";

/** A row of the administration of modules. */
export interface IModuleRow {
  /** The slug of the module. */
  readonly slug: string;
  /** The name of its registration, else its slug. */
  readonly name: string;
  /** The registration of a customer module, which its page changes; none for a module of the installation. */
  readonly customerModule?: ICustomerModule;
  /** The version of its configuration, once this page loaded it. */
  readonly version?: string;
  /** Its state. */
  readonly state: IModuleRowState;
}
