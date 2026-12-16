import { describe, expect, it } from "vitest";
import { createModulePagesRouter, uncoveredRoutes } from "@fundusstack/module-sdk/testing";
import mcpGateway from "./fixtures/mcpGateway/module.ts";

// ModuleRouteStory and PluginStory, which render with it, are tested by module tests.

describe("createModulePagesRouter", () => {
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
