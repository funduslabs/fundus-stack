import { toast } from "@fundusstack/module-sdk/components";
import { describeWriteError } from "../services/describeWriteError.ts";
import { useHost } from "./useHost.ts";

/**
 * Shows the refusal of a change in a toast, in the page's language.
 *
 * @returns The function that shows an error.
 */
export function useWriteErrorToast(): (error: Error) => void {
  const { i18n } = useHost();
  return (error) => toast(describeWriteError(i18n, error), { variant: "error" });
}
