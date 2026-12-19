import { getContainerRuntimeClient } from "testcontainers";

/**
 * Pauses or resumes a container (`docker pause`): its port stays open but
 * nothing answers, as with a hanging dependency.
 */
export async function setContainerPaused(containerId: string, state: "paused" | "running"): Promise<void> {
  const client = await getContainerRuntimeClient();
  const handle = client.container.getById(containerId);
  await (state === "paused" ? handle.pause() : handle.unpause());
}
