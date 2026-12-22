import type { Platform } from "@fundusstack/module-sdk";
import { createPlatform, SDK_VERSION } from "@fundusstack/module-sdk/host";
import { useMemo } from "react";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import { showToast } from "../services/showToast.ts";

/**
 * The platform object of the host's own pages, for the shared fields of the
 * module SDK (`UrlField`). The pages and plugins of a module get
 * the object of their module instead.
 *
 * @param value The value of the host's context.
 * @returns The platform object, a new one when the permissions change.
 */
export function useHostPlatform({ session, fetch }: IHostContextValue): Platform {
  const { principal, tenant, permissions } = session;
  return useMemo(
    () =>
      createPlatform({
        principal,
        tenant,
        module: { slug: "platform", name: "Fundus", version: SDK_VERSION },
        permissions,
        toast: showToast,
        fetch,
      }),
    [principal, tenant, permissions, fetch],
  );
}
