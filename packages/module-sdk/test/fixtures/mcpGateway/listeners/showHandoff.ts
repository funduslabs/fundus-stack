import type { IListenerHandler } from "@fundusstack/module-sdk";

/** What the listener of the example configuration saw: each handoff and the module it ran for. */
export const shown: { handoffId: string; module: string; servers: unknown }[] = [];

/** The handler of the listener of `handoffOpened`: it reads the servers through the platform's `fetch`. */
export const showHandoff: IListenerHandler<{ handoffId: string }> = async ({ handoffId }, platform) => {
  const response = await platform.fetch("/api/mcp-gateway/v1/servers");
  const servers: unknown = await response.json();
  shown.push({ handoffId, module: platform.module.slug, servers });
};
