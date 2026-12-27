/** The definition of the selected policy of the example console, in Cedar. */
export const CEDAR_POLICY = `// No write tools outside business hours
forbid (
  principal,
  action == Action::"call_tool",
  resource
)
when {
  resource.access == "write" &&
  (context.time.hour < 7 || context.time.hour >= 20 || context.time.weekday in [6, 7])
}
unless {
  context.approval.status == "approved"
};`;
