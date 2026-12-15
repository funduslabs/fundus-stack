import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { uncoveredRoutes } from "@fundusstack/storybook";
import { composeStories } from "@storybook/react-vite";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { bootHost } from "./bootstrap/bootHost.ts";
import * as routeStories from "./routes.stories.tsx";
import type { RouteParameter } from "./testing/RouteStory.tsx";
import { sampleFederation } from "./testing/sampleProduct.tsx";

afterEach(cleanup);

/** What a page shows while it reads: skeletons, spinners, busy regions. */
const LOADING = '[aria-busy="true"], [data-slot="skeleton"], [data-slot="spinner"]';

const composed = composeStories(routeStories);
const stories = Object.entries(composed);

/** Until the page's reads have answered. */
const settled = () => waitFor(() => expect(document.querySelector(LOADING)).toBeNull(), { timeout: 5000 });

/**
 * Every story is a test: it must render its page's heading once the data
 * has loaded (behind the dialog its address opens, if any), run its `play`
 * function, and axe must find no WCAG 2.2 AA violations. Colour contrast
 * cannot be measured in jsdom; the Storybook a11y panel checks it in a real
 * browser.
 */
describe("the route stories", () => {
  for (const [name, Story] of stories) {
    it(`${name} renders accessibly`, async () => {
      const { heading, dialog } = Story.parameters["route"] as RouteParameter;
      await Story.load();
      render(<Story />);
      // A modal dialog hides the page from assistive technology.
      const hidden = dialog !== undefined;
      await screen.findByRole("heading", { level: 1, name: heading, hidden }, { timeout: 5000 });
      if (dialog !== undefined) await screen.findByRole("dialog", { name: dialog }, { timeout: 5000 });
      await settled();
      if (Story.play !== undefined) {
        await Story.play({ canvasElement: document.body });
        await settled();
      }
      const { violations } = await axe.run(document.body, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
        },
        rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
      });
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
    });
  }
});

describe("the route stories", () => {
  it("cover every route of the host", async () => {
    // The router the stories boot for the owner: the host's pages, the sample product and an unavailable one.
    await composed.Home.load();
    const { router } = await bootHost({
      fetch: createPlatformFetch(),
      federation: sampleFederation,
      browserLanguage: "en",
    });
    const paths = stories.map(([, Story]) => (Story.parameters["route"] as RouteParameter).path);
    expect(uncoveredRoutes(router, paths)).toEqual([]);
  });
});
