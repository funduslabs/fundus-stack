import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { BookOpen, ShieldCheck } from "lucide-react";
import type { JSX } from "react";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { DOCUMENTATION_URL } from "../../../constants/DOCUMENTATION_URL.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOpenCertificateAuthority } from "../../../hooks/useOpenCertificateAuthority.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { CustomerServicesSection } from "./CustomerServicesSection.tsx";
import { ModulesSection } from "./ModulesSection.tsx";

/**
 * The organization's modules and customer services
 * (`/organization/modules-and-services`), each section for the holders of its
 * permission: `platform.manage_modules` and `platform.manage_services`. With
 * neither the page is not found and nothing is read. The certificate
 * authority their servers trust opens above it, also with
 * `?action=certificate-authority`.
 *
 * @returns The page.
 */
export function ModulesAndServicesPage(): JSX.Element {
  const { permissions } = useHost().session;
  const canManageModules = permissions.includes(PLATFORM_PERMISSIONS.manageModules);
  const canManageServices = permissions.includes(PLATFORM_PERMISSIONS.manageServices);
  if (!canManageModules && !canManageServices) return <NotFoundPage />;
  return (
    <Page>
      <ModulesAndServicesHeader />
      {canManageModules && <ModulesSection />}
      {canManageServices && <CustomerServicesSection />}
    </Page>
  );
}

/**
 * The title, the button that opens the certificate authority and the link to the documentation.
 *
 * @returns The header.
 */
function ModulesAndServicesHeader(): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const openAuthority = useOpenCertificateAuthority();
  useRequestedAction("certificate-authority", openAuthority);
  return (
    <PageHeader
      title={t.fixed("pageTitle")}
      description={t.fixed("pageDescription")}
      actions={
        <>
          <Button onClick={openAuthority}>
            <ShieldCheck aria-hidden />
            {t.fixed("authorityPageTitle")}
          </Button>
          <Button asChild>
            <a href={DOCUMENTATION_URL} target="_blank" rel="noopener noreferrer">
              <BookOpen aria-hidden />
              {i18n.fixed("shell.documentation")}
            </a>
          </Button>
        </>
      }
    />
  );
}
