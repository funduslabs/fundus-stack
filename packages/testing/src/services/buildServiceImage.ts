import { relative } from "node:path";
import { GenericContainer } from "testcontainers";
import type { IBuildServiceImageArgs } from "../interfaces/IBuildServiceImageArgs.ts";

/**
 * Builds the image of a service from its Dockerfile with BuildKit and tags
 * it, for the service tests of a run (policy 06 § 6.3 (1)). The image stays
 * until `removeServiceImage` removes it.
 *
 * @returns The tag.
 */
export async function buildServiceImage(args: IBuildServiceImageArgs): Promise<string> {
  await GenericContainer.fromDockerfile(args.context, relative(args.context, args.dockerfile))
    .withBuildkit()
    .build(args.tag, { deleteOnExit: false });
  return args.tag;
}
