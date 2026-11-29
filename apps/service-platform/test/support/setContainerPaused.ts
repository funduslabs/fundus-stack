import type { StartedTestContainer } from "testcontainers";
import { getContainerRuntimeClient } from "testcontainers";

/**
 * Pauses or resumes a container (`docker pause`): its port stays open but
 * nothing answers, as with a hanging dependency.
 */
export async function setContainerPaused(
  container: StartedTestContainer,
  state: "paused" | "running",
): Promise<void> {
  const client = await getContainerRuntimeClient();
  const handle = client.container.getById(container.getId());
  await (state === "paused" ? handle.pause() : handle.unpause());
}
