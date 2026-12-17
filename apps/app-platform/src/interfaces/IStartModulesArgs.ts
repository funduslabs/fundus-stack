import type { IPlatformRuntime } from "@fundusstack/module-sdk/host";
import type { IBootedHost } from "./IBootedHost.ts";
import type { IBootHostArgs } from "./IBootHostArgs.ts";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostSession } from "./IHostSession.ts";

/** What `startModules` needs: the input of the boot and what it read and created. */
export interface IStartModulesArgs {
  /** The input of `bootHost`. */
  readonly input: IBootHostArgs;
  /** The session the page starts with. */
  readonly session: IHostSession;
  /** The modules of the tenant. */
  readonly moduleList: readonly IHostModule[];
  /** The runtime every module shares. */
  readonly runtime: IPlatformRuntime;
  /** The router of the console. */
  readonly router: IBootedHost["router"];
}
