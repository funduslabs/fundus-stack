/// <reference types="vite/client" />
import { composeStories } from "@storybook/react-vite";
import { cleanup, render } from "@testing-library/react";
import type { ComponentType } from "react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";

/**
 * Every story is a test: it must render, and axe must find no accessibility
 * violations. Colour contrast cannot be measured in jsdom; the Storybook a11y
 * panel checks it in a real browser.
 */
const modules = import.meta.glob<Parameters<typeof composeStories>[0]>("./**/*.stories.tsx", {
  eager: true,
});

afterEach(cleanup);

for (const [path, module] of Object.entries(modules)) {
  // oxlint-disable-next-line vitest/valid-title -- titles are the story file paths
  describe(path, () => {
    for (const [name, Story] of Object.entries(composeStories(module) as Record<string, ComponentType>)) {
      it(`${name} renders accessibly`, async () => {
        render(<Story />);
        const { violations } = await axe.run(document.body, {
          rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
        });
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
      });
    }
  });
}
