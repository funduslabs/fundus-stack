import { Plus } from "lucide-react";
import type { JSX } from "react/jsx-runtime";
import { Button } from "../../../components/Button.tsx";
import { CopyButton } from "../../../components/CopyButton.tsx";
import { Field, Fieldset } from "../../../components/Field.tsx";
import { Input } from "../../../components/Input.tsx";
import { Page, PageHeader, PageSection } from "../../../components/Page.tsx";
import { RadioGroup, RadioGroupItem } from "../../../components/RadioGroup.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/Select.tsx";
import { Slider } from "../../../components/Slider.tsx";
import { Switch } from "../../../components/Switch.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/Table.tsx";
import { Textarea } from "../../../components/Textarea.tsx";
import { apiKeys } from "../constants/data.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";

export function SettingsPage(): JSX.Element {
  const t = useConsoleText();
  return (
    <Page>
      <PageHeader
        title={t("console.settingsPage.settings")}
        description={t("console.settingsPage.configureHowThisTenantSigns")}
      />

      <PageSection
        layout="split"
        title={t("console.settingsPage.tenant")}
        description={t("console.settingsPage.visibleToAllMembersOf")}
      >
        <div className="flex flex-col gap-5">
          <Field label={t("console.settingsPage.name")}>
            <Input defaultValue="Acme Corp" />
          </Field>
          <Field
            label={t("console.settingsPage.tenantId")}
            description={t("console.settingsPage.useItInApiCalls")}
          >
            <Input
              readOnly
              defaultValue="ten_01JD7XQ8M3K2"
              inputClassName="font-mono text-sm"
              trailing={
                <CopyButton
                  value="ten_01JD7XQ8M3K2"
                  label={t("console.settingsPage.copyTenantId")}
                  className="-mr-1.5 size-7"
                />
              }
            />
          </Field>
          <Field
            label={t("console.settingsPage.dataRegion")}
            description={t("console.settingsPage.fixedAtCreation")}
            disabled
          >
            <Select defaultValue="eu">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eu">{t("console.settingsPage.euFrankfurt")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field
            label={t("console.settingsPage.noticeForMembers")}
            description={t("console.settingsPage.shownOnTheLoginScreen")}
          >
            <Textarea defaultValue="Use of AI agents is subject to the Acme acceptable use policy (AUP-7)." />
          </Field>
        </div>
      </PageSection>

      <PageSection
        layout="split"
        title={t("console.settingsPage.signIn")}
        description={t("console.settingsPage.appliesToEveryMemberAnd")}
      >
        <div className="flex flex-col gap-6">
          <Fieldset legend={t("console.settingsPage.loginMethod")}>
            <RadioGroup defaultValue="sso" aria-label={t("console.settingsPage.loginMethod")}>
              <RadioGroupItem
                value="sso"
                label={t("console.settingsPage.ssoOnly")}
                description={t("console.settingsPage.membersSignInWithMicrosoft")}
              />
              <RadioGroupItem
                value="sso-password"
                label={t("console.settingsPage.ssoAndPassword")}
                description={t("console.settingsPage.allowsBreakGlassAccountsWith")}
              />
            </RadioGroup>
          </Fieldset>
          <Field
            label={t("console.settingsPage.requirePhishingResistantMfa")}
            description={t("console.settingsPage.passkeysOrFido2KeysFor")}
            orientation="horizontal"
            controlPlacement="end"
          >
            <Switch defaultChecked />
          </Field>
          <Field
            label={t("console.settingsPage.sessionLifetime")}
            description={t("console.settingsPage.n8HoursThenMembersSign")}
          >
            <Slider defaultValue={[8]} min={1} max={24} />
          </Field>
        </div>
      </PageSection>

      <PageSection
        title={t("console.settingsPage.apiKeys")}
        description={t("console.settingsPage.forCiPipelinesAndIntegrations")}
        actions={
          <Button size="sm">
            <Plus /> {t("console.settingsPage.createKey")}
          </Button>
        }
      >
        <Table>
          <TableCaption className="sr-only">{t("console.settingsPage.apiKeys")}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>{t("console.settingsPage.name")}</TableHead>
              <TableHead>{t("console.settingsPage.key")}</TableHead>
              <TableHead>{t("console.settingsPage.created")}</TableHead>
              <TableHead>{t("console.settingsPage.lastUsed")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apiKeys.map((key) => (
              <TableRow key={key.id}>
                <TableCell className="font-medium">{key.name}</TableCell>
                <TableCell>
                  <span className="font-mono text-sm text-fg-muted">
                    {t("console.settingsPage.maskedKey", { prefix: key.prefix })}
                  </span>
                </TableCell>
                <TableCell className="text-fg-muted">{key.created}</TableCell>
                <TableCell className="text-fg-muted">{key.lastUsed}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PageSection>

      <PageSection
        title={t("console.settingsPage.deleteTenant")}
        description={t("console.settingsPage.removesAllServersPoliciesAnd")}
        actions={<Button variant="danger">{t("console.settingsPage.deleteTenant")}</Button>}
      />
    </Page>
  );
}
