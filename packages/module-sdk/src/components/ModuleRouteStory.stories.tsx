import type { Meta, StoryObj } from "@storybook/react-vite";
import gateway from "../../test/fixtures/gateway/module.ts";
import { ModuleRouteStory } from "./ModuleRouteStory.tsx";

const meta: Meta<typeof ModuleRouteStory> = {
  title: "Testing/ModuleRouteStory",
  parameters: { layout: "padded" },
  component: ModuleRouteStory,
  args: {
    module: gateway,
    path: "/approvals",
    platformVersion: "0.5.0",
    permissions: ["gateway.use"],
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A page of the example configuration of the vault note "Module SDK", below `/gateway`. */
export const Approvals: IStory = {};
