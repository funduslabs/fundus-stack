// A customer module with the plugin of the vault note "Module SDK".
import { defineModule, definePlugin, type IModule } from "@fundusstack/module-sdk";
import { serverTabs } from "../mcpGateway/extensionPoints/serverTabs.ts";

const config: IModule = defineModule({
  slug: "x-costs",
  version: "0.1.0",
  // Set by the build preset in a module; here by hand, because no build runs.
  platform: "^0.5",
  plugins: [
    definePlugin(serverTabs, {
      meta: { label: { en: "Costs", de: "Kosten" } },
      order: 20,
      isEnabled: ({ permissions }) => permissions.has("x-costs.view"),
      load: () => import("../mcpGateway/components/CostsTab.tsx").then((file) => file.CostsTab),
    }),
  ],
});
export default config;
