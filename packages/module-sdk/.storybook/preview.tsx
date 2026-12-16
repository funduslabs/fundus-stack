import { mockApiLoader } from "@fundusstack/storybook";
import type { Preview } from "@storybook/react-vite";

/** The API of each story's `parameters.mockApi.handlers`, through MSW. */
const preview: Preview = {
  loaders: [mockApiLoader],
  parameters: { a11y: { test: "error" } },
};

export default preview;
