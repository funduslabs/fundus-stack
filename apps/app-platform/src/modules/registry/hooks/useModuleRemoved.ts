import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { MODULES_PATH } from "../constants/MODULES_PATH.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * Says that a customer module was removed, and goes back to the list.
 *
 * @returns The function to call with the name of the removed module.
 */
export function useModuleRemoved(): (name: string) => void {
  const t = useRegistryText();
  const navigate = useNavigate();
  return (name) => {
    toast(t("removed", { name }), { variant: "success" });
    void navigate({ to: MODULES_PATH, ignoreBlocker: true });
  };
}
