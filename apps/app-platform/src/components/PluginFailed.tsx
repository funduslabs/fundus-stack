import { Alert, Button } from "@fundusstack/ui";
import { useHost } from "../providers/HostProvider.tsx";

/**
 * The place of a plugin that failed to load or crashed; the rest of the
 * page keeps working. A file of an old version may be gone after an update
 * of its module, so it offers to load the page again.
 */
export function PluginFailed() {
  const { i18n } = useHost();
  return (
    <Alert
      tone="warning"
      actions={
        <Button size="sm" variant="secondary" onClick={() => location.reload()}>
          {i18n.t("module.reload")}
        </Button>
      }
    >
      {i18n.t("plugin.failed")}
    </Alert>
  );
}
