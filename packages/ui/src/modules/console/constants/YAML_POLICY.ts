/** The definition of the selected policy of the example console, in YAML. */
export const YAML_POLICY = `name: No write tools outside business hours
effect: forbid
match:
  action: call_tool
  resource.access: write
when:
  any:
    - time.hour: { lt: 7 }
    - time.hour: { gte: 20 }
    - time.weekday: { in: [6, 7] }
unless:
  approval.status: approved`;
