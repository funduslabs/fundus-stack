import { PassThrough } from "node:stream";
import { getContainerRuntimeClient } from "testcontainers";

/**
 * Follows the stdout of a running container from now on, also one another
 * process started, and hands every complete line to `onLine`.
 *
 * @param args - The id of the container to follow and the callback that receives each line.
 * @returns A function that stops following.
 */
export async function followContainerLines(args: {
  readonly containerId: string;
  readonly onLine: (line: string) => void;
}): Promise<() => void> {
  const client = await getContainerRuntimeClient();
  const { dockerode } = client.container;
  const stream = await dockerode
    .getContainer(args.containerId)
    .logs({ follow: true, stdout: true, stderr: false, since: Math.floor(Date.now() / 1000) - 1 });
  const stdout = new PassThrough();
  dockerode.modem.demuxStream(stream, stdout, new PassThrough());
  let pending = "";
  stdout.on("data", (chunk: Buffer) => {
    const lines = `${pending}${chunk.toString()}`.split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) args.onLine(line);
  });
  return () => {
    if ("destroy" in stream && typeof stream.destroy === "function") stream.destroy();
  };
}
