import { Alert, Button } from "@fundusstack/module-sdk/components";
import { type JSX, useContext } from "react";
import { useHost } from "../hooks/useHost.ts";
import { QuietPluginsContext } from "../providers/QuietPluginsContext.ts";

/**
 * The place of a plugin that failed to load or crashed; the rest of the
 * page keeps working. A file of an old version may be gone after an update
 * of its module, so it offers to load the page again.
 *
 * @returns The alert, or `null` where plugins have no place of their own.
 */
export function PluginFailed(): JSX.Element | null {
  const { i18n } = useHost();
  if (useContext(QuietPluginsContext)) return null;
  return (
    <Alert
      tone="warning"
      actions={
        <Button size="sm" variant="secondary" onClick={handleReloadClick}>
          {i18n.fixed("module.reload")}
        </Button>
      }
    >
      {i18n.fixed("plugin.failed")}
    </Alert>
  );
}

/** Loads the page again, with the files of the module's current version. */
function handleReloadClick(): void {
  location.reload();
}
