/** The relation of `secrets/folder` that holds whoever was given a right. */
export const RIGHT_RELATIONS = {
  list: "lister",
  reveal: "revealer",
  write: "writer",
  manage: "manager",
  use: "consumer",
} as const;
