// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/inter";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/geist";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/space-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- the host's stylesheet
import "../src/styles.css";
import { mockApiLoader } from "@fundusstack/module-sdk/testing";
import type { Preview } from "@storybook/react-vite";

/**
 * The host's fonts and stylesheet, as `src/index.tsx` loads them, and the
 * platform API of each story's `parameters.mockApi.handlers` through MSW.
 */
const preview: Preview = {
  loaders: [mockApiLoader],
  parameters: { layout: "fullscreen", a11y: { test: "error" } },
};

export default preview;
