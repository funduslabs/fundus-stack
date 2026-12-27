import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import type { ISupport } from "../interfaces/ISupport.ts";
import { limitedSupportRequest } from "../services/limitedSupportRequest.ts";
import { supportHrefOf } from "../services/supportHrefOf.ts";
import { useSupportTarget } from "./useSupportTarget.ts";

/**
 * The help of the installation for a place that is no button, such as a
 * menu item or a text that mentions it. For a button, use `SupportButton`.
 *
 * ```tsx
 * const support = useSupport();
 * if (support.isAvailable) support.open({ subject: "Import failed" });
 * ```
 *
 * @returns Whether there is help, and how to open it.
 */
export function useSupport(): ISupport {
  const { support } = usePlatformRuntime();
  const target = useSupportTarget();
  return {
    isAvailable: target.kind !== "none",
    open(request = {}) {
      if (target.kind === "none") return;
      if (target.kind === "module") return support.open(limitedSupportRequest(request));
      window.open(supportHrefOf({ target, request }), "_blank", "noopener,noreferrer");
    },
  };
}
