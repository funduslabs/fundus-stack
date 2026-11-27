import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    base: "dark",
    brandTitle: "Fundus UI",
    colorPrimary: "#5e6ad2",
    colorSecondary: "#5e6ad2",
    appBg: "#0a0a0c",
    appContentBg: "#111215",
    appPreviewBg: "#111215",
    appBorderColor: "#24252b",
    appBorderRadius: 8,
    barBg: "#111215",
    textColor: "#ececef",
    textMutedColor: "#9a9ca6",
    fontBase: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
  }),
});
