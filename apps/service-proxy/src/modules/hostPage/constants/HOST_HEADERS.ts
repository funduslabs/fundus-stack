/** Security headers of every answer of the host, the page and its files. */
export const HOST_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin",
  "cross-origin-opener-policy": "same-origin",
} as const;
