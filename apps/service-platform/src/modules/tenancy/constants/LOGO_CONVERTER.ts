/** The child process that converts logos, as `rolldown.logos.config.ts` builds it and `runLogoConversion` starts it. */
export const LOGO_CONVERTER = {
  /** Its folder in the working directory, the only one it may read. */
  directory: ".output/logos",
  /** Its program in that folder. */
  file: "convertLogo.mjs",
  /** The line it writes when the image library is loaded: what fails before is no fault of the file. */
  ready: "ready\n",
  /** The most characters of a PNG in base64: one of `LOGO_BOX` that cannot be compressed has about 355,000. */
  imageLength: 360_000,
  /** The most characters it may write. */
  answerLength: 361_000,
} as const;
