import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, PageSection } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { CustomerServicesTable } from "./CustomerServicesTable.tsx";
import { RegisterCustomerServiceDialog } from "./RegisterCustomerServiceDialog.tsx";

/**
 * The services the organization runs itself, and registering one, also with
 * `?action=register-service`.
 *
 * @returns The section.
 */
export function CustomerServicesSection(): JSX.Element {
  const t = useRegistryText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectCustomerServices);
  const [isRegistering, setIsRegistering] = useState(false);
  const registerButton = useRef<HTMLButtonElement>(null);
  useRequestedAction("register-service", () => setIsRegistering(true));
  const register = !isOff && (
    <Button ref={registerButton} variant="primary" onClick={() => setIsRegistering(true)}>
      <Plus aria-hidden />
      {t.fixed("register")}
    </Button>
  );
  return (
    <PageSection title={t.fixed("title")} description={t.fixed("description")} actions={register}>
      <FeatureOffNotice feature={PLATFORM_FEATURES.connectCustomerServices} />
      <CustomerServicesTable />
      <RegisterCustomerServiceDialog
        open={isRegistering && !isOff}
        onOpenChange={setIsRegistering}
        returnFocusTo={registerButton}
      />
    </PageSection>
  );
}
