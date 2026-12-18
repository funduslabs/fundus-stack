import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { platformHandlers, type PlatformHandlersOptions } from "./platformHandlers.ts";
import { type RouteLoaded, routeLoader, type RouteParameter, RouteStory } from "./RouteStory.tsx";

/**
 * What every route story shares: the console booted as `startHost` boots
 * it, at `parameters.route.path`, against the in-memory platform API of
 * `platformHandlers.ts` (MSW), with the modules of `sampleModules.tsx`: the
 * sample module `notes` and the mock products `mcp-gateway` and
 * `connector`, `legacy` unavailable, and `reports` a product not enabled.
 * Each route has its stories in the `*.stories.tsx` next to the file that
 * defines it, titled `Routes/<route>`. `test/stories.spec.ts` opens every
 * one and fails for a route without a story.
 */
export const routeMeta = {
  loaders: [routeLoader],
  render: (_args, { loaded, parameters }) => (
    <RouteStory loaded={loaded as RouteLoaded} parameters={parameters} />
  ),
} satisfies Meta;

export type RouteStoryObj = StoryObj<typeof routeMeta>;

/** A story at `route.path`, against a platform API of its own (signed in as the owner by default). */
export function at(route: RouteParameter, platform: PlatformHandlersOptions = {}): RouteStoryObj {
  return { parameters: { route, mockApi: { handlers: { platform: platformHandlers(platform) } } } };
}

/** No session: the screens before the console. */
export const signedOut = { signedOut: true } as const;

/**
 * Opens the command menu as a user does, with Ctrl+K, types `search` and
 * waits for the group `group` of what the platform found.
 */
export function openCommandMenu(search = "", group?: string): NonNullable<RouteStoryObj["play"]> {
  return async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = await page.findByRole("combobox");
    if (search !== "") await userEvent.type(input, search);
    if (group !== undefined) await page.findByRole("group", { name: group }, { timeout: 3000 });
  };
}

/**
 * Opens the notifications in the top bar as a user does and waits until
 * `shown` is in their panel: a notification, the empty state or the error.
 */
export function openNotifications(shown: string): NonNullable<RouteStoryObj["play"]> {
  return async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(await page.findByRole("button", { name: /^(Notifications|Benachrichtigungen)/u }));
    const panel = await page.findByRole("dialog", { name: /^(Notifications|Benachrichtigungen)$/u });
    await within(panel).findByText(shown, {}, { timeout: 3000 });
  };
}
