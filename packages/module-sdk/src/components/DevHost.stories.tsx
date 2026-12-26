import type { Meta, StoryObj } from "@storybook/react-vite";
import { within } from "storybook/test";
import mcpGateway from "../../test/fixtures/mcpGateway/module.ts";
import { defineModule } from "../services/defineModule.ts";
import { DevHost } from "./DevHost.tsx";

/** The example configuration as its source declares it, without the range the build preset sets. */
function fromSource(): Omit<typeof mcpGateway, "platform"> {
  const { platform: _range, ...declared } = mcpGateway;
  return declared;
}

const meta: Meta<typeof DevHost> = {
  title: "Testing/DevHost",
  parameters: { layout: "padded" },
  component: DevHost,
  args: { slug: "mcp-gateway", load: () => Promise.resolve({ default: defineModule(fromSource()) }) },
  // The page is there only once the module is loaded, its pages are mounted and the router rendered the layout;
  // until then the story shows "Loading …" or nothing. Waiting here keeps tests and the a11y panel off that state.
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await page.findByRole("heading", { level: 1 }, { timeout: 5000 });
    await page.findByRole("main", {}, { timeout: 5000 });
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The development host of mcp-gateway, as `pnpm dev` of the module opens it. */
export const Default: IStory = {};

/** A module for another platform version: the host's check refuses it. */
export const DefectiveModule: IStory = {
  args: { load: () => Promise.resolve({ default: defineModule({ ...fromSource(), platform: "^0.1" }) }) },
};

/** A module whose `./module` could not be loaded. */
export const UnavailableModule: IStory = {
  args: { load: () => Promise.reject(new Error("the remote does not answer")) },
};
