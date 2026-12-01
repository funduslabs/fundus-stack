/**
 * Which image a container of the test environment runs.
 */
export interface ContainerImageInput {
  /** The image; the pinned one of `containerImages` when absent. */
  readonly image?: string;
}
