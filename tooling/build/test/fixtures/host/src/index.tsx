import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { type ComponentType, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";

interface SampleRoutes {
  useState: typeof useState;
  Page: ComponentType;
}

declare global {
  interface Window {
    fundusSmoke?: { sameReact: boolean } | { error: string };
  }
}

/**
 * Sample of `module-platform`: registers a remote at runtime and renders what
 * its `./routes` entry exports, as the host does after login.
 */
async function start() {
  registerRemotes([{ name: "fundus_sample", entry: "/_modules/sample/1.0.0/mf-manifest.json" }]);
  const routes = await loadRemote<{ default: SampleRoutes }>("fundus_sample/routes");
  if (!routes) throw new Error("fundus_sample/routes did not load.");
  window.fundusSmoke = { sameReact: routes.default.useState === useState };
  const { Page } = routes.default;
  createRoot(document.querySelector("#root")!).render(
    <Suspense fallback={null}>
      <Page />
    </Suspense>,
  );
}

start().catch((error: unknown) => {
  window.fundusSmoke = { error: String(error) };
});
