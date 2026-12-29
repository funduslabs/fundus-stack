import {
  Button,
  CodeBlock,
  CopyButton,
  DescriptionList,
  PageSection,
} from "@fundusstack/module-sdk/components";
import { Download } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICertificateSectionProps } from "../interfaces/ICertificateSectionProps.ts";
import { downloadPem } from "../services/downloadPem.ts";

/** The name of the downloaded file. */
const FILE_NAME = "certificate-authority.pem";

/**
 * The certificate of the authority: subject, fingerprint and validity, and
 * the PEM to copy or download.
 *
 * @param props The authority.
 * @returns The section.
 */
export function CertificateSection({ authority }: ICertificateSectionProps): JSX.Element {
  const t = useRegistryText();
  const { language } = useHost().i18n;
  const pem = authority.certificate ?? "";
  const actions = (
    <>
      <CopyButton
        value={pem}
        label={t("authorityCopy")}
        copiedLabel={t("authorityCopied")}
        failedLabel={t("authorityCopyFailed")}
      />
      <Button onClick={() => downloadPem(FILE_NAME, pem)}>
        <Download aria-hidden />
        {t.fixed("authorityDownload")}
      </Button>
    </>
  );
  return (
    <PageSection
      title={t.fixed("authorityCertificateTitle")}
      description={t.fixed("authorityCertificateDescription")}
      actions={actions}
    >
      <DescriptionList
        items={[
          { term: t.fixed("authoritySubject"), details: authority.subject ?? "" },
          {
            term: t.fixed("authorityFingerprint"),
            details: <span className="font-mono break-all">{authority.fingerprintSha256}</span>,
          },
          { term: t.fixed("authorityValidFrom"), details: formatDateTime(language, authority.validFrom) },
          { term: t.fixed("authorityValidUntil"), details: formatDateTime(language, authority.validUntil) },
        ]}
      />
      <CodeBlock className="mt-4" code={pem} />
    </PageSection>
  );
}
