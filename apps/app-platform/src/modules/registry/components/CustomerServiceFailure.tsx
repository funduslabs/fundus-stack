import { Alert, Button, EmptyState } from "@fundusstack/module-sdk/components";
import { Server } from "lucide-react";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { isHidden } from "../../../services/isHidden.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceFailureProps } from "../interfaces/ICustomerServiceFailureProps.ts";
import { CustomerServiceShell } from "./CustomerServiceShell.tsx";

/**
 * The page of a customer service that could not be read: missing, or
 * failed with a way to try again.
 *
 * @param props The error and what tries again.
 * @returns The page.
 */
export function CustomerServiceFailure({ error, onRetry }: ICustomerServiceFailureProps): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const retry = (
    <Button size="sm" onClick={onRetry}>
      {t("retry")}
    </Button>
  );
  return (
    <CustomerServiceShell title={t("title")}>
      {isHidden(error) ? (
        <EmptyState icon={<Server />} title={t("notFound")} />
      ) : (
        <Alert tone="danger" title={t("loadFailed")} actions={retry}>
          {errorText(i18n, error)}
        </Alert>
      )}
    </CustomerServiceShell>
  );
}
