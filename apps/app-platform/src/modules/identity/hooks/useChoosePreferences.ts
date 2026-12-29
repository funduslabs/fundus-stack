import { toast } from "@fundusstack/module-sdk/components";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IHostPreferences } from "../../../interfaces/IHostPreferences.ts";
import { useIdentityText } from "./useIdentityText.ts";
import { useSaveAccountPreferences } from "./useSaveAccountPreferences.ts";

/**
 * Applies a new language or theme at once and saves it on the account;
 * when saving fails, it still applies in this browser and a toast says so.
 *
 * @returns The function that takes the user's choice.
 */
export function useChoosePreferences(): (changes: Partial<IHostPreferences>) => void {
  const t = useIdentityText();
  const { i18n, setPreferences } = useHost();
  const save = useSaveAccountPreferences();
  return (changes) => {
    setPreferences(changes);
    save.mutate(changes, {
      onError: (error) =>
        toast(t.fixed("appearanceNotSaved"), { description: errorText(i18n, error), variant: "error" }),
    });
  };
}
