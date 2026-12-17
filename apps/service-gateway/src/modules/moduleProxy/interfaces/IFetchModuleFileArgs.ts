import type { RequestFields } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { IModuleLookup } from "../../../interfaces/IModuleLookup.ts";

/** The arguments of `fetchModuleFile`. */
export interface IFetchModuleFileArgs {
  /** The application. */
  readonly application: ApplicationContext;
  /** The request of the browser. */
  readonly fields: RequestFields;
  /** The module whose server has the file. */
  readonly module: IModuleLookup["modules"][number];
  /** The tenant whose client certificate a customer module's server gets. */
  readonly tenantId: string;
  /** The path of the file below the module's address. */
  readonly path: string;
  /** `GET` or `HEAD`. */
  readonly method: string;
  /** Whether the file has a content hash in its name: then it is not revalidated. */
  readonly isHashed: boolean;
}
