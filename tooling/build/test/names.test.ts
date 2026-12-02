import { describe, expect, it } from "vitest";

import { modulePublicPath, productNamespace, remoteName } from "../src/index.ts";

describe("names of a product", () => {
  it("derives namespace and remote name from the slug", () => {
    expect(productNamespace("mcp-gateway")).toBe("mcp_gateway");
    expect(remoteName("mcp-gateway")).toBe("fundus_mcp_gateway");
    expect(remoteName("policy")).toBe("fundus_policy");
  });

  it.each(["MCP-Gateway", "mcp_gateway", "-mcp", "mcp--gateway", "1mcp", "", "mcp-gateway-"])(
    "rejects the slug %j",
    (slug) => {
      expect(() => remoteName(slug)).toThrow(/Invalid product slug/);
    },
  );

  it("reserves the slug platform", () => {
    expect(() => remoteName("platform")).toThrow(/reserved/);
  });

  it("puts the build below /_modules/<slug>/<version>/", () => {
    expect(modulePublicPath("mcp-gateway", "1.4.0")).toBe("/_modules/mcp-gateway/1.4.0/");
  });

  it.each(["1.4", "1.4.0-rc.1", "1.4.0+build", "v1.4.0", "01.4.0", "../1.4.0"])(
    "rejects the version %j",
    (version) => {
      expect(() => modulePublicPath("mcp-gateway", version)).toThrow(/Invalid product version/);
    },
  );
});
