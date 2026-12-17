/** Headers of every file the module proxy serves. */
export const MODULE_FILE_HEADERS = {
  "x-content-type-options": "nosniff",
  "cross-origin-resource-policy": "same-origin",
  // A file opened on its own (an SVG) runs nothing on the tenant's origin.
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
} as const;
