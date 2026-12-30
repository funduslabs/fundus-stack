import type { JSX } from "react";
import type { IProfileProps } from "../interfaces/IProfileProps.ts";
import { StepUpProvider } from "../providers/StepUpProvider.tsx";
import { AccountPluginSections } from "./AccountPluginSections.tsx";
import { AccountSection } from "./AccountSection.tsx";
import { AppearanceSection } from "./AppearanceSection.tsx";
import { AuthenticatorAppsSection } from "./AuthenticatorAppsSection.tsx";
import { SessionsSection } from "./SessionsSection.tsx";

/**
 * The user's own profile, an area of the account (`?account=profile`):
 * the account, the language and theme, the authenticator apps, the
 * sessions, the sections of the plugins of `platform.account.sections` and the development section of another module, if any.
 * Changes to the apps ask for a new proof of identity where the platform demands it.
 *
 * @param props The development section.
 * @returns The sections.
 */
export function Profile({ development }: IProfileProps): JSX.Element {
  return (
    <StepUpProvider>
      <AccountSection />
      <AppearanceSection />
      <AuthenticatorAppsSection />
      <SessionsSection />
      <AccountPluginSections />
      {development}
    </StepUpProvider>
  );
}
