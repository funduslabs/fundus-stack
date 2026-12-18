/**
 * What `buildServiceImage` needs to build the image of a service.
 */
export interface IBuildServiceImageArgs {
  /** The Dockerfile, e.g. `apps/service-platform/Dockerfile`. */
  readonly dockerfile: string;
  /** The build context, e.g. the repository root. */
  readonly context: string;
  /** Tag of the image, e.g. `fundus-test/service-platform:<run>`. */
  readonly tag: string;
}
