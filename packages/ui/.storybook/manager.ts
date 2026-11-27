import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    base: "dark",
    brandTitle: "Fundus UI",
    colorPrimary: "#fa500f",
    colorSecondary: "#fa500f",
    appBg: "#101013",
    appContentBg: "#17171b",
    appPreviewBg: "#17171b",
    appBorderColor: "#2a2a31",
    appBorderRadius: 4,
    barBg: "#17171b",
    textColor: "#fafaf4",
    textMutedColor: "#a1a1aa",
    fontBase: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
  }),
});
