/**
 * Look of a section that a link of the sidebar leads to. Its `before` is the background of the
 * highlight, invisible until then: from the line above to the line below,
 * and wider than the lines by more than its round corners, so that it meets
 * them along their whole length. The first section has no line above it.
 */
export const SETTINGS_SECTION_CLASSES =
  "relative isolate scroll-mt-2 before:pointer-events-none before:absolute before:-inset-x-4 before:inset-y-0 before:-z-10 before:rounded-xl before:bg-accent-subtle before:opacity-0 first:before:-top-4";
