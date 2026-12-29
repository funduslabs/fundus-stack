import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IProfilePageProps } from "../interfaces/IProfilePageProps.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { StepUpProvider } from "../providers/StepUpProvider.tsx";
import { AccountPluginSections } from "./AccountPluginSections.tsx";
import { AccountSection } from "./AccountSection.tsx";
import { AppearanceSection } from "./AppearanceSection.tsx";
import { AuthenticatorAppsSection } from "./AuthenticatorAppsSection.tsx";
import { SessionsSection } from "./SessionsSection.tsx";

/**
 * The user's own profile (`/account/profile`), opened from the user menu:
 * the account, the language and theme, the authenticator apps, the
 * sessions, the sections of the plugins of `platform.account.sections` and the development section of another module, if any.
 * Changes to the apps ask for a new proof of identity where the platform demands it.
 *
 * @param props The development section.
 * @returns The page.
 */
export function ProfilePage({ development }: IProfilePageProps): JSX.Element {
  const t = useIdentityText();
  return (
    <StepUpProvider>
      <Page>
        <PageHeader title={t.fixed("profileTitle")} description={t.fixed("profileDescription")} />
        <AccountSection />
        <AppearanceSection />
        <AuthenticatorAppsSection />
        <SessionsSection />
        <AccountPluginSections />
        {development}
      </Page>
    </StepUpProvider>
  );
}
