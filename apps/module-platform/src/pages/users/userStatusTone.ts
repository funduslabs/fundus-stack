/** The badge tone of a user's status. */
export function userStatusTone(status: string | undefined): "success" | "neutral" {
  return status === "deactivated" ? "neutral" : "success";
}
