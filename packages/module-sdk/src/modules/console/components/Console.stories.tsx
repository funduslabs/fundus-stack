import type { Meta, StoryObj } from "@storybook/react-vite";
import { Console } from "./Console.tsx";

/**
 * A small admin console built only from `@fundusstack/module-sdk/components`. Navigate with the
 * sidebar or ⌘K; each story opens a different page. Use it to judge
 * typefaces, themes and density on realistic content.
 */
const meta: Meta<typeof Console> = {
  title: "Examples/Gateway console",
  component: Console,
  parameters: { layout: "fullscreen" },
};

export default meta;

/** The overview page. */
export const Overview: StoryObj<typeof meta> = { args: { initialPage: "overview" } };

/** The list of servers. */
export const Servers: StoryObj<typeof meta> = { args: { initialPage: "servers" } };

/** The page of one server. */
export const ServerDetail: StoryObj<typeof meta> = { args: { initialPage: "server" } };

/** The policies. */
export const Policies: StoryObj<typeof meta> = { args: { initialPage: "policies" } };

/** The audit log. */
export const AuditLog: StoryObj<typeof meta> = { args: { initialPage: "audit" } };

/** The tenant's settings. */
export const Settings: StoryObj<typeof meta> = { args: { initialPage: "settings" } };
