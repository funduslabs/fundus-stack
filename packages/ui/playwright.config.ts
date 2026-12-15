import { defineModuleTestConfig } from "@fundusstack/storybook/playwright";
import type { PlaywrightTestConfig } from "playwright/test";

const config: PlaywrightTestConfig = defineModuleTestConfig({ port: 6106 });
export default config;
