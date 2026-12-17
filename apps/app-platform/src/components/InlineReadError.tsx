import { Alert, Button } from "@fundusstack/ui";
import { useHost } from "../providers/HostProvider.tsx";

/**
 * A part of a page that could not be read, with the reason and a retry,
 * instead of a spinner that never ends or a list that looks empty.
 */
export function InlineReadError({ error, onRetry }: { readonly error: Error; readonly onRetry: () => void }) {
  const { i18n } = useHost();
  return (
    <Alert
      tone="danger"
      title={i18n.t("orgAccess.readFailed")}
      actions={
        <Button size="sm" onClick={onRetry}>
          {i18n.t("orgAccess.retry")}
        </Button>
      }
    >
      {error.message}
    </Alert>
  );
}
