import { Alert, DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useCurrentSession } from "../hooks/useCurrentSession.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useIsMfaRequiredByOrganization } from "../hooks/useIsMfaRequiredByOrganization.ts";
import { useMfaFactorColumns } from "../hooks/useMfaFactorColumns.tsx";
import { useMfaFactorRowActions } from "../hooks/useMfaFactorRowActions.tsx";
import { useMfaFactors } from "../hooks/useMfaFactors.ts";
import { AddAuthenticatorButton } from "./AddAuthenticatorButton.tsx";
import { AuthenticatorAppsNotes } from "./AuthenticatorAppsNotes.tsx";
import { RenewedCodesDialog } from "./RenewedCodesDialog.tsx";

/**
 * The user's authenticator apps: add one, new recovery codes, remove one.
 * The last active app has no removal where the platform keeps it (an
 * emergency account, or an organization that requires MFA).
 *
 * @returns The section with the apps.
 */
export function AuthenticatorAppsSection(): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const factors = useMfaFactors();
  const session = useCurrentSession().data;
  const isOrganizationRequired = useIsMfaRequiredByOrganization().data === true;
  const rows = factors.data ?? [];
  const isBreakGlass = session?.isBreakGlass === true;
  const hasPending = rows.some((factor) => factor.status === "pending");
  const columns = useMfaFactorColumns();
  const actions = useMfaFactorRowActions(rows, isBreakGlass || isOrganizationRequired);
  const add = <AddAuthenticatorButton disabled={hasPending || factors.isPending} />;
  return (
    <PageSection title={t.fixed("appsTitle")} description={t.fixed("appsDescription")} actions={add}>
      <div className="flex flex-col gap-3">
        <AuthenticatorAppsNotes
          isSso={session?.method === "sso"}
          isBreakGlass={isBreakGlass}
          isOrganizationRequired={isOrganizationRequired}
          hasPending={hasPending}
        />
        {factors.isError && <Alert tone="danger">{errorText(i18n, factors.error)}</Alert>}
        {!factors.isError && (
          <DataTable
            columns={columns}
            rows={rows}
            getRowId={(factor) => factor.id}
            getRowLabel={(factor) => factor.name}
            getRowActions={actions.getRowActions}
            caption={t("appsTitle")}
            isLoading={factors.isPending}
            emptyState={t.fixed("appsEmpty")}
          />
        )}
      </div>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
      <RenewedCodesDialog codes={actions.codes} onClose={actions.forgetCodes} />
    </PageSection>
  );
}
