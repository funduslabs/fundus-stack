import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useEffect, useState } from "react";
import costs from "../../test/fixtures/costs/module.ts";
import { serverTabs } from "../../test/fixtures/mcpGateway/extensionPoints/serverTabs.ts";
import { createTestPlatform } from "../services/createTestPlatform.ts";
import { defineModule } from "../services/defineModule.ts";
import { definePlugin } from "../services/definePlugin.ts";
import { PluginStory } from "./PluginStory.tsx";

/** A tab on the page of an MCP server that shows `label`. */
function tab(label: string) {
  return definePlugin(serverTabs, {
    meta: { label: { en: label, de: label } },
    load: () => Promise.resolve(({ serverId }: { serverId: string }) => <p>{`${label} of ${serverId}`}</p>),
  });
}

/** The tab of x-costs in a test platform whose permissions follow the args. */
function CostsTab({ permissions }: { readonly permissions: readonly string[] }): JSX.Element {
  const [test] = useState(() =>
    createTestPlatform({ platformVersion: "0.5.0", permissions, extensionPoints: [serverTabs] }),
  );
  useEffect(() => test.setPermissions(permissions), [test, permissions]);
  return (
    <PluginStory module={costs} extensionPoint={serverTabs} props={{ serverId: "srv_1" }} platform={test} />
  );
}

const meta: Meta<{ permissions: readonly string[] }> = {
  title: "Testing/PluginStory",
  parameters: { layout: "padded" },
  args: { permissions: ["x-costs.view"] },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The tab of x-costs for the extension point of mcp-gateway, shown while x-costs is enabled. */
export const PluginOfAnotherOwner: IStory = {
  render: ({ permissions }) => <CostsTab permissions={permissions} />,
};

/** The second of the module's two plugins of the extension point. */
export const SecondPlugin: IStory = {
  render: () => (
    <PluginStory
      module={defineModule({ slug: "x-twice", version: "1.0.0", plugins: [tab("Usage"), tab("Costs")] })}
      extensionPoint={serverTabs}
      props={{ serverId: "srv_2" }}
      index={1}
    />
  ),
};
