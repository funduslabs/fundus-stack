import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { defineModule, definePlugin } from "@fundusstack/module-sdk";
import {
  createModulePagesRouter,
  createTestPlatform,
  ModuleRouteStory,
  PluginStory,
  uncoveredRoutes,
} from "@fundusstack/module-sdk/testing";
import costs from "./fixtures/costs/module.ts";
import { serverTabs } from "./fixtures/mcpGateway/extensionPoints/serverTabs.ts";
import mcpGateway from "./fixtures/mcpGateway/module.ts";

afterEach(cleanup);

/** A tab on the page of an MCP server that shows `label`. */
function tab(label: string) {
  return definePlugin(serverTabs, {
    meta: { label: { en: label, de: label } },
    load: () => Promise.resolve(({ serverId }: { serverId: string }) => <p>{`${label} of ${serverId}`}</p>),
  });
}

describe("ModuleRouteStory", () => {
  it("renders a page of a module configuration below /<slug>", async () => {
    await act(
      async () =>
        void render(
          <ModuleRouteStory
            module={mcpGateway}
            path="/approvals"
            platformVersion="0.5.0"
            permissions={["mcp-gateway.use"]}
          />,
        ),
    );
    expect(await screen.findByRole("heading", { name: "Approvals" })).toBeTruthy();
  });

  it("mounts no page while the module is not enabled for the user", async () => {
    const { router } = await createModulePagesRouter({ module: mcpGateway, platformVersion: "0.5.0" });
    expect(router.routesByPath).not.toHaveProperty("/mcp-gateway/approvals");
    const enabled = await createModulePagesRouter({
      module: mcpGateway,
      platformVersion: "0.5.0",
      permissions: ["mcp-gateway.use"],
    });
    expect(enabled.router.routesByPath).toHaveProperty("/mcp-gateway/approvals");
  });

  it("rejects a defective module with the host's reason", async () => {
    await expect(createModulePagesRouter({ module: mcpGateway })).rejects.toThrow(
      /is not in the range \^0\.5/u,
    );
  });
});

describe("PluginStory", () => {
  it("renders one plugin for an extension point of another owner, while it is enabled", async () => {
    const test = createTestPlatform({
      platformVersion: "0.5.0",
      permissions: ["x-costs.view"],
      extensionPoints: [serverTabs],
    });
    await act(
      async () =>
        void render(
          <PluginStory
            module={costs}
            extensionPoint={serverTabs}
            props={{ serverId: "srv_1" }}
            platform={test}
          />,
        ),
    );
    expect(await screen.findByText("Costs of srv_1 by x-costs")).toBeTruthy();

    act(() => test.setPermissions([]));
    expect(screen.queryByText("Costs of srv_1 by x-costs")).toBeNull();
  });

  it("renders the plugin of the index among the module's plugins of the extension point", async () => {
    const twice = defineModule({ slug: "x-twice", version: "1.0.0", plugins: [tab("Usage"), tab("Costs")] });
    await act(
      async () =>
        void render(
          <PluginStory module={twice} extensionPoint={serverTabs} props={{ serverId: "srv_2" }} index={1} />,
        ),
    );
    expect(await screen.findByText("Costs of srv_2")).toBeTruthy();
  });
});

describe("uncoveredRoutes", () => {
  it("lists the pages of a module that no story opens", async () => {
    const { router } = await createModulePagesRouter({
      module: mcpGateway,
      platformVersion: "0.5.0",
      permissions: ["mcp-gateway.use"],
    });
    expect(uncoveredRoutes(router, [])).toEqual(["/mcp-gateway/approvals"]);
    expect(uncoveredRoutes(router, ["/mcp-gateway/approvals?status=open"])).toEqual([]);
  });
});
