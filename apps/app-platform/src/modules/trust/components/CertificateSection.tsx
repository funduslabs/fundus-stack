import { Button, CodeBlock, CopyButton, DescriptionList, PageSection } from "@fundusstack/ui";
import { Download } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useTrustText } from "../hooks/useTrustText.ts";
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
  const t = useTrustText();
  const { language } = useHost().i18n;
  const pem = authority.certificate ?? "";
  const actions = (
    <>
      <CopyButton value={pem} label={t("copy")} copiedLabel={t("copied")} failedLabel={t("copyFailed")} />
      <Button onClick={() => downloadPem(FILE_NAME, pem)}>
        <Download aria-hidden />
        {t("download")}
      </Button>
    </>
  );
  return (
    <PageSection title={t("certificateTitle")} description={t("certificateDescription")} actions={actions}>
      <DescriptionList
        items={[
          { term: t("subject"), details: authority.subject ?? "" },
          {
            term: t("fingerprint"),
            details: <span className="font-mono break-all">{authority.fingerprintSha256}</span>,
          },
          { term: t("validFrom"), details: formatDateTime(language, authority.validFrom) },
          { term: t("validUntil"), details: formatDateTime(language, authority.validUntil) },
        ]}
      />
      <CodeBlock className="mt-4" code={pem} />
    </PageSection>
  );
}
