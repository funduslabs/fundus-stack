import { Page, PageHeader } from "@fundusstack/ui";
import type { JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { StepUpProvider } from "../providers/StepUpProvider.tsx";
import { AccountSection } from "./AccountSection.tsx";
import { AppearanceSection } from "./AppearanceSection.tsx";
import { AuthenticatorAppsSection } from "./AuthenticatorAppsSection.tsx";
import { SessionsSection } from "./SessionsSection.tsx";

/**
 * The user's own profile (`/account/profile`), opened from the user menu:
 * the account, the language and theme, the authenticator apps and the
 * sessions. Changes to the apps ask for a new proof of identity where the
 * platform demands it.
 *
 * @returns The page.
 */
export function ProfilePage(): JSX.Element {
  const t = useIdentityText();
  return (
    <StepUpProvider>
      <Page>
        <PageHeader title={t("profileTitle")} description={t("profileDescription")} />
        <AccountSection />
        <AppearanceSection />
        <AuthenticatorAppsSection />
        <SessionsSection />
      </Page>
    </StepUpProvider>
  );
}
