import { Alert, Button, EmptyState } from "@fundusstack/module-sdk/components";
import { Puzzle } from "lucide-react";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { isHidden } from "../../../services/isHidden.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleFailureProps } from "../interfaces/ICustomerModuleFailureProps.ts";
import { CustomerModuleShell } from "./CustomerModuleShell.tsx";

/**
 * The page of a customer module that could not be read: missing, or failed
 * with a way to try again.
 *
 * @param props The error and what tries again.
 * @returns The page.
 */
export function CustomerModuleFailure({ error, onRetry }: ICustomerModuleFailureProps): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const retry = (
    <Button size="sm" onClick={onRetry}>
      {t.fixed("retry")}
    </Button>
  );
  return (
    <CustomerModuleShell title={t.fixed("modulesTitle")}>
      {isHidden(error) ? (
        <EmptyState icon={<Puzzle />} title={t.fixed("modulesNotFound")} />
      ) : (
        <Alert tone="danger" title={t.fixed("modulesLoadOneFailed")} actions={retry}>
          {errorText(i18n, error)}
        </Alert>
      )}
    </CustomerModuleShell>
  );
}
