// The example configuration of the vault note "Module SDK", with the platform
// range, which no build preset sets here: the tests load it without a build.
import {
  defineModule,
  definePlugin,
  on,
  platformNavigationItems,
  platformRoutes,
  type IModule,
} from "@fundusstack/module-sdk";
import { handoffOpened } from "../handoff/events.ts";
import { serverTabs } from "./extensionPoints/serverTabs.ts";

const config: IModule = defineModule({
  slug: "mcp-gateway",
  version: "1.4.0",
  // Set by the build preset in a module; here by hand, because no build runs.
  platform: "^0.5",
  isEnabled: ({ permissions }) => permissions.has("mcp-gateway.use"),
  extensionPoints: [serverTabs],
  plugins: [
    definePlugin(platformRoutes, {
      load: () => import("./routes/moduleRoutes.ts").then((file) => file.moduleRoutes),
    }),
    definePlugin(platformNavigationItems, {
      order: 10,
      isEnabled: ({ permissions }) => permissions.has("mcp-gateway.approve_servers"),
      meta: { label: { en: "Approvals", de: "Freigaben" }, icon: "check", path: "/approvals" },
    }),
  ],
  listeners: [on(handoffOpened, () => import("./listeners/showHandoff.ts").then((file) => file.showHandoff))],
});
export default config;
