import { useLanguage } from "@fundusstack/module-sdk";
import { Field, Input, Switch } from "@fundusstack/module-sdk/components";

/** The texts of the mock products' settings, in every language. */
const TEXTS = {
  en: {
    approval: "New servers need an approval",
    approvalDescription: "Agents reach a new MCP server only after an administrator has approved it.",
    auditDays: "Keep the audit log for (days)",
    auditDaysDescription: "Older entries are deleted every night.",
    alert: "Report lost connections",
    alertDescription: "Administrators get a notification when a connector is offline for five minutes.",
    renewDays: "Renew certificates before they expire (days)",
    renewDaysDescription: "Connectors fetch their new certificate on their own.",
  },
  de: {
    approval: "Neue Server brauchen eine Freigabe",
    approvalDescription:
      "Agenten erreichen einen neuen MCP-Server erst, wenn ein Administrator ihn freigegeben hat.",
    auditDays: "Audit-Log aufbewahren (Tage)",
    auditDaysDescription: "Ältere Einträge werden jede Nacht gelöscht.",
    alert: "Verbindungsabbrüche melden",
    alertDescription:
      "Administratoren erhalten eine Benachrichtigung, wenn ein Connector fünf Minuten offline ist.",
    renewDays: "Zertifikate vor dem Ablauf erneuern (Tage)",
    renewDaysDescription: "Connectors holen ihr neues Zertifikat selbst.",
  },
} as const;

/** The settings of the mock Gateway; they change on the page only. */
export function GatewaySettings() {
  const text = TEXTS[useLanguage()];
  return (
    <div className="flex flex-col gap-5">
      <Field
        label={text.approval}
        description={text.approvalDescription}
        orientation="horizontal"
        controlPlacement="end"
      >
        <Switch defaultChecked />
      </Field>
      <Field label={text.auditDays} description={text.auditDaysDescription}>
        <Input type="number" min={1} defaultValue={90} className="max-w-32" />
      </Field>
    </div>
  );
}

/** The settings of the mock Connector; they change on the page only. */
export function ConnectorSettings() {
  const text = TEXTS[useLanguage()];
  return (
    <div className="flex flex-col gap-5">
      <Field
        label={text.alert}
        description={text.alertDescription}
        orientation="horizontal"
        controlPlacement="end"
      >
        <Switch defaultChecked />
      </Field>
      <Field label={text.renewDays} description={text.renewDaysDescription}>
        <Input type="number" min={1} defaultValue={14} className="max-w-32" />
      </Field>
    </div>
  );
}
