import { platformCommands } from "../extensionPoints/platformCommands.ts";
import { platformHomeWidgets } from "../extensionPoints/platformHomeWidgets.ts";
import { platformNavigationItems } from "../extensionPoints/platformNavigationItems.ts";
import { platformRoutes } from "../extensionPoints/platformRoutes.ts";

/** The extension points the host offers. */
export const PLATFORM_EXTENSION_POINTS = [
  platformRoutes,
  platformNavigationItems,
  platformCommands,
  platformHomeWidgets,
] as const;
