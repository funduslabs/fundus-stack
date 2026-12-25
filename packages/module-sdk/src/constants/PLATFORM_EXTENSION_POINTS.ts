import { platformCommands } from "../extensionPoints/platformCommands.ts";
import { platformHomeWidgets } from "../extensionPoints/platformHomeWidgets.ts";
import { platformNavigationItems } from "../extensionPoints/platformNavigationItems.ts";
import { platformOrganizationSettingsSections } from "../extensionPoints/platformOrganizationSettingsSections.ts";
import { platformRoutes } from "../extensionPoints/platformRoutes.ts";
import { platformTours } from "../extensionPoints/platformTours.ts";
import { platformUrlSources } from "../extensionPoints/platformUrlSources.ts";

/** The extension points the host offers. */
export const PLATFORM_EXTENSION_POINTS: readonly [
  typeof platformRoutes,
  typeof platformNavigationItems,
  typeof platformCommands,
  typeof platformHomeWidgets,
  typeof platformOrganizationSettingsSections,
  typeof platformUrlSources,
  typeof platformTours,
] = [
  platformRoutes,
  platformNavigationItems,
  platformCommands,
  platformHomeWidgets,
  platformOrganizationSettingsSections,
  platformUrlSources,
  platformTours,
] as const;
