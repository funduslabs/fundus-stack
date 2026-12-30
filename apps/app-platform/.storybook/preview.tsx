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
import { mockApiLoader } from "@fundusstack/module-sdk/fakes";
import type { Preview } from "@storybook/react-vite";

/**
 * The host's fonts and stylesheet, as `src/index.tsx` loads them, and the
 * platform API of each story's `parameters.mockApi.handlers` through MSW. In
 * `storybook dev` it answers after a short random time, as a real one does; the
 * module tests open the built Storybook, where it answers at once. "Mock API" in the toolbar, or
 * `&globals=mockApi:slow` in the address, makes it slow enough to look at the loading states.
 */
const preview: Preview = {
  loaders: [mockApiLoader],
  initialGlobals: { mockApi: "normal" },
  globalTypes: {
    mockApi: {
      description: "How fast the mock API answers",
      toolbar: {
        title: "Mock API",
        icon: "timer",
        items: [
          { value: "normal", title: "Normal" },
          { value: "slow", title: "Slow (4 s)" },
        ],
      },
    },
  },
  parameters: { layout: "fullscreen", a11y: { test: "error" }, mockApi: { isDelayed: import.meta.env.DEV } },
};

export default preview;
