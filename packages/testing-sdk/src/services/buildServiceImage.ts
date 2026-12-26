import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { inheritedEnvironment } from "../config/inheritedEnvironment.ts";
import type { IBuildServiceImageArgs } from "../interfaces/IBuildServiceImageArgs.ts";

/** How much output a build may write, in bytes; one that writes more is ended. */
const OUTPUT_LIMIT = 67_108_864;

/**
 * Builds the image of a service from its Dockerfile with BuildKit and tags
 * it, for the service tests of a run (policy 06 § 6.3 (1)). The image stays
 * until `removeServiceImage` removes it.
 *
 * It runs `docker build`, as CI does for the published images, and not the
 * build of Testcontainers, which reports no reason when a build fails and
 * pulls the base images without the registry login of the machine.
 *
 * @param args - The Dockerfile, the build context and the tag of the image.
 * @returns The tag.
 * @throws When the build fails, with its output.
 */
export async function buildServiceImage(args: IBuildServiceImageArgs): Promise<string> {
  // The error of a command that fails holds its stderr, where BuildKit writes the output of the build.
  await promisify(execFile)(
    "docker",
    ["build", "--progress", "plain", "--file", args.dockerfile, "--tag", args.tag, args.context],
    { maxBuffer: OUTPUT_LIMIT, env: { ...inheritedEnvironment(), DOCKER_BUILDKIT: "1" } },
  );
  return args.tag;
}
