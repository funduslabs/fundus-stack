import type { ReactNode } from "react";
import type { IPluginSource } from "../interfaces/IPluginSource.ts";
import { PluginSourceContext } from "./PluginSourceContext.ts";

/** The props of `PluginRegistryProvider`. */
export interface IPluginRegistryProviderProps {
  /** The registry of `createPluginRegistry`. */
  readonly registry: IPluginSource;
  /** The host's application. */
  readonly children?: ReactNode;
}

/**
 * Gives `usePlugin` in the host and in every module the plugins of the
 * registry. The host renders it once around its application.
 * @param props The registry and the children.
 * @returns The children with the registry.
 */
export function PluginRegistryProvider({ registry, children }: IPluginRegistryProviderProps): ReactNode {
  return <PluginSourceContext value={registry}>{children}</PluginSourceContext>;
}
