/**
 * The selectors of the two marks, for a module that records the screen. A
 * recording masks every text whose own element is not `fixedText`, every
 * input, attribute and picture whatever mark it carries, and replaces an
 * element with `neverRecord` and everything in it by an empty box.
 */
export const RECORDING_SELECTORS = {
  fixedText: '[data-recording="fixed-text"]',
  neverRecord: '[data-recording="never-record"]',
} as const;
