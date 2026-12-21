/** The tone and text of the badge of every status of a secret reference other than `ok`. */
export const SECRET_STATUS_BADGES = {
  missing: { tone: "danger", text: "secretReference.missing" },
  sourceUnavailable: { tone: "warning", text: "secretReference.sourceUnavailable" },
  noAccess: { tone: "neutral", text: "secretReference.noAccess" },
} as const;
