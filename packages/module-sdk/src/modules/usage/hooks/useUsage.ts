import { useMemo } from "react";
import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import { usePlatform } from "../../../PlatformContext.tsx";
import type { IUsage } from "../interfaces/IUsage.ts";

/**
 * Reports what people do in the calling module, and the errors it catches,
 * without knowing who listens. Without a receiver nothing happens.
 *
 * ```tsx
 * const { reportError } = useUsage();
 * ```
 *
 * @returns The two functions, the same ones on every render.
 */
export function useUsage(): IUsage {
  const { usage } = usePlatformRuntime();
  const { slug } = usePlatform().module;
  return useMemo(
    () => ({
      reportAction: (action) => usage.reportAction(slug, action),
      reportError: (error) => usage.reportError(slug, error),
    }),
    [usage, slug],
  );
}
