import type { ISupportRequest } from "./ISupportRequest.ts";

/** What the host tells the plugin of `platform.support`. */
export interface ISupportPluginProps {
  /** Where the plugin is shown: on the page `/support`, or in the dialog above any other page. */
  readonly variant: "page" | "dialog";
  /** What the request starts with; empty when somebody only opened the help. */
  readonly request: ISupportRequest;
  /** Closes the dialog; absent on the page. */
  readonly onClose?: (() => void) | undefined;
  /** The path of the page the dialog was opened on, without its query; absent on the page `/support`. */
  readonly path?: string | undefined;
  /** Semver of the platform the console runs. */
  readonly platformVersion: string;
  /** The slugs of the modules of the tenant that the console could not load. */
  readonly failedModules: readonly string[];
}
