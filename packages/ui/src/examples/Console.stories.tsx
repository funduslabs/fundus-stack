import type { Meta, StoryObj } from "@storybook/react-vite";
import { Console } from "./console/Console.tsx";

/**
 * A small admin console built only from `@fundusstack/ui`. Navigate with the
 * sidebar or ⌘K; each story opens a different page. Use it to judge
 * typefaces, themes and density on realistic content.
 */
const meta = {
  title: "Examples/Gateway console",
  component: Console,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Console>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = { args: { initialPage: "overview" } };
export const Servers: Story = { args: { initialPage: "servers" } };
export const ServerDetail: Story = { args: { initialPage: "server" } };
export const Policies: Story = { args: { initialPage: "policies" } };
export const AuditLog: Story = { args: { initialPage: "audit" } };
export const Settings: Story = { args: { initialPage: "settings" } };
