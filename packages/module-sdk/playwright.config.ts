import { defineModuleTestConfig } from "@fundusstack/module-sdk/playwright";
import type { PlaywrightTestConfig } from "playwright/test";

const config: PlaywrightTestConfig = defineModuleTestConfig({ port: 6107 });
export default config;
