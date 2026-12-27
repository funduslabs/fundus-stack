import { usePlatform, useTheme } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { useEffect } from "react";
import type { JSX } from "react/jsx-runtime";

/** The page of the sample module, with the user and theme of the host, which shows a toast in the host's toaster. */
export function Page(): JSX.Element {
  const { principal, module } = usePlatform();
  const theme = useTheme();
  useEffect(() => {
    toast("A toast of the module", { id: "sample" });
  }, []);
  return (
    <p
      data-testid="module-page"
      data-page-theme={theme}
    >{`Hello ${principal.displayName} from ${module.slug}`}</p>
  );
}
