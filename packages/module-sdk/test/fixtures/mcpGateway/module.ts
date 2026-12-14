// The example configuration of the vault note "Module SDK", apart from the
// listeners (the event bus is not part of the module SDK yet) and with the
// platform range, which no build preset sets here: the tests load it without a build.
import {
  defineModule,
  definePlugin,
  platformNavigationItems,
  platformRoutes,
  type IModule,
} from "@funduslabs/module-sdk";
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
});
export default config;
