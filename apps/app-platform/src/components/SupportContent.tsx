import { platformSupport, usePlugin } from "@fundusstack/module-sdk";
import { SDK_VERSION } from "@fundusstack/module-sdk/host";
import type { JSX } from "react";
import { useFailedModules } from "../hooks/useFailedModules.ts";
import type { ISupportContentProps } from "../interfaces/ISupportContentProps.ts";

/**
 * The help itself, the same on its page and in its dialog: the plugin of
 * `platform.support`. Both exist only with one.
 *
 * @param props See {@link ISupportContentProps}.
 * @returns The help, or `null` without a module that provides it.
 */
export function SupportContent(props: ISupportContentProps): JSX.Element | null {
  const plugin = usePlugin(platformSupport);
  const failedModules = useFailedModules();
  if (plugin === undefined) return null;
  return (
    <plugin.Component
      key={plugin.key}
      {...props}
      platformVersion={SDK_VERSION}
      failedModules={failedModules}
    />
  );
}
