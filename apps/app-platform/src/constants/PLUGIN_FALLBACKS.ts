import { PluginFailed } from "../components/PluginFailed.tsx";
import { PluginLoading } from "../components/PluginLoading.tsx";

/** What a plugin's place shows while it loads and after it failed. */
export const PLUGIN_FALLBACKS = { Loading: PluginLoading, Failed: PluginFailed } as const;
