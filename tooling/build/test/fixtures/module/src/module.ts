import { defineModule, definePlugin, platformRoutes, type IModule } from "@fundusstack/module-sdk";

/** The module configuration of a sample module, without `platform`: the build preset sets it. */
const config: IModule = defineModule({
  slug: "sample",
  version: "1.0.0",
  plugins: [
    definePlugin(platformRoutes, {
      load: () => import("./routes/moduleRoutes.tsx").then((file) => file.moduleRoutes),
    }),
  ],
});
export default config;
