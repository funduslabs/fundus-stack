import { FundusError } from "@fundusstack/platform-sdk/core";
import { toast } from "@fundusstack/module-sdk/components";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * Reports a failed action on a customer service as a toast: that someone
 * changed it meanwhile (`412`), else what the platform answered.
 *
 * @returns The function that reports an error.
 */
export function useActionFailed(): (error: Error) => void {
  const t = useRegistryText();
  const { i18n } = useHost();
  return (error) => {
    const stale = error instanceof FundusError && error.code === "precondition_failed";
    toast(t.fixed(stale ? "stale" : "actionFailed"), {
      variant: "error",
      ...(stale ? {} : { description: errorText(i18n, error) }),
    });
  };
}
