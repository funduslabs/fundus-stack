import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { AuthorityNotice } from "./AuthorityNotice.tsx";
import { CustomerServicesTable } from "./CustomerServicesTable.tsx";
import { RegisterCustomerServiceDialog } from "./RegisterCustomerServiceDialog.tsx";

/**
 * The organization's customer services (`/organization/customer-services`),
 * and registering one, also with the command menu (`?action=register`).
 * Needs `platform.manage_services`; without it the page is not found.
 *
 * @returns The page.
 */
export function CustomerServicesPage(): JSX.Element {
  const { session } = useHost();
  return session.permissions.includes(PLATFORM_PERMISSIONS.manageServices) ? (
    <CustomerServices />
  ) : (
    <NotFoundPage />
  );
}

/**
 * The list and the dialog that registers a service.
 *
 * @returns The page.
 */
function CustomerServices(): JSX.Element {
  const t = useRegistryText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectCustomerServices);
  const [isRegistering, setIsRegistering] = useState(false);
  const registerButton = useRef<HTMLButtonElement>(null);
  useRequestedAction("register", () => setIsRegistering(true));
  const register = !isOff && (
    <Button ref={registerButton} variant="primary" onClick={() => setIsRegistering(true)}>
      <Plus aria-hidden />
      {t.fixed("register")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={t.fixed("title")} description={t.fixed("description")} actions={register} />
      <FeatureOffNotice feature={PLATFORM_FEATURES.connectCustomerServices} />
      <AuthorityNotice />
      <CustomerServicesTable />
      <RegisterCustomerServiceDialog
        open={isRegistering && !isOff}
        onOpenChange={setIsRegistering}
        returnFocusTo={registerButton}
      />
    </Page>
  );
}
