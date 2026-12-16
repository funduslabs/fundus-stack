import {
  defineModule,
  definePlugin,
  platformHomeWidgets,
  platformNavigationItems,
  platformRoutes,
} from "@fundusstack/module-sdk";

/** The range of platform versions, which the build sets as the build preset would. */
declare const FUNDUS_PLATFORM_RANGE: string;

/**
 * The module configuration of the sample module `notes`: its pages and
 * home widget, loaded lazily, and its navigation, with the settings only
 * for those who hold `notes.manage`. Active for those who hold `notes.use`.
 */
export default defineModule({
  slug: "notes",
  version: "1.4.0",
  platform: FUNDUS_PLATFORM_RANGE,
  isEnabled: ({ permissions }) => permissions.has("notes.use"),
  plugins: [
    definePlugin(platformRoutes, { load: () => import("./routes.ts").then((file) => file.routes) }),
    definePlugin(platformNavigationItems, {
      meta: { label: { en: "Notebooks", de: "Notizbücher" }, icon: "book", path: "/notebooks" },
    }),
    definePlugin(platformNavigationItems, {
      isEnabled: ({ permissions }) => permissions.has("notes.manage"),
      meta: { label: { en: "Settings", de: "Einstellungen" }, icon: "settings", path: "/settings" },
    }),
    definePlugin(platformHomeWidgets, {
      load: () => import("./RecentNotes.ts").then((file) => file.RecentNotes),
    }),
  ],
});
