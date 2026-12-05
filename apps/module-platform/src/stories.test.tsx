import { createPlatformFetch } from "@funduslabs/module-sdk";
import { uncoveredRoutes } from "@funduslabs/storybook";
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

/**
 * Every story is a test: it must render its page's heading once the data
 * has loaded, and axe must find no WCAG 2.2 AA violations. Colour contrast
 * cannot be measured in jsdom; the Storybook a11y panel checks it in a real
 * browser.
 */
describe("the route stories", () => {
  for (const [name, Story] of stories) {
    it(`${name} renders accessibly`, async () => {
      const { heading } = Story.parameters["route"] as RouteParameter;
      await Story.load();
      render(<Story />);
      await screen.findByRole("heading", { level: 1, name: heading }, { timeout: 5000 });
      // Until the page's reads have answered.
      await waitFor(() => expect(document.querySelector(LOADING)).toBeNull(), { timeout: 5000 });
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
