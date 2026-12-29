import { platformAccountSections } from "../extensionPoints/platformAccountSections.ts";
import { platformCommands } from "../extensionPoints/platformCommands.ts";
import { platformHomeWidgets } from "../extensionPoints/platformHomeWidgets.ts";
import { platformNavigationItems } from "../extensionPoints/platformNavigationItems.ts";
import { platformOrganizationPages } from "../extensionPoints/platformOrganizationPages.ts";
import { platformOrganizationSettingsSections } from "../extensionPoints/platformOrganizationSettingsSections.ts";
import { platformRoutes } from "../extensionPoints/platformRoutes.ts";
import { platformSignInQuestions } from "../extensionPoints/platformSignInQuestions.ts";
import { platformSupport } from "../extensionPoints/platformSupport.ts";
import { platformTours } from "../extensionPoints/platformTours.ts";
import { platformUrlSources } from "../extensionPoints/platformUrlSources.ts";
import { platformUsageReceivers } from "../extensionPoints/platformUsageReceivers.ts";

/** The extension points the host offers. */
export const PLATFORM_EXTENSION_POINTS: readonly [
  typeof platformRoutes,
  typeof platformNavigationItems,
  typeof platformCommands,
  typeof platformHomeWidgets,
  typeof platformOrganizationPages,
  typeof platformOrganizationSettingsSections,
  typeof platformUrlSources,
  typeof platformTours,
  typeof platformSupport,
  typeof platformUsageReceivers,
  typeof platformSignInQuestions,
  typeof platformAccountSections,
] = [
  platformRoutes,
  platformNavigationItems,
  platformCommands,
  platformHomeWidgets,
  platformOrganizationPages,
  platformOrganizationSettingsSections,
  platformUrlSources,
  platformTours,
  platformSupport,
  platformUsageReceivers,
  platformSignInQuestions,
  platformAccountSections,
] as const;
