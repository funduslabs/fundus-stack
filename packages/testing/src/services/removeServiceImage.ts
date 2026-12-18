import { getContainerRuntimeClient } from "testcontainers";

/**
 * Removes an image `buildServiceImage` built, once the run no longer needs
 * it. An image that is already gone is no error.
 */
export async function removeServiceImage(tag: string): Promise<void> {
  const client = await getContainerRuntimeClient();
  await client.container.dockerode
    .getImage(tag)
    .remove({ force: true })
    .catch((error: unknown) => {
      if (!(error instanceof Error && "statusCode" in error && error.statusCode === 404)) throw error;
    });
}
