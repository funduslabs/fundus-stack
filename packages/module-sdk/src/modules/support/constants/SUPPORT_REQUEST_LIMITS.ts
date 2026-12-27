/** How many characters a request may start with: enough for a prepared text, and short enough for every mail program. */
export const SUPPORT_REQUEST_LIMITS = { subject: 200, message: 2000 } as const;
