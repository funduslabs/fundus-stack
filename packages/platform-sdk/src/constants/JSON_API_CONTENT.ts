/** The headers of a JSON:API write: the body and the answer are `application/vnd.api+json`. */
export const JSON_API_CONTENT = {
  accept: "application/vnd.api+json",
  "content-type": "application/vnd.api+json",
} as const;
