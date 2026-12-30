import { NeverRecord } from "@fundusstack/module-sdk";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICertificateAuthorityDialogProps } from "../interfaces/ICertificateAuthorityDialogProps.ts";
import { CertificateAuthorityDetails } from "./CertificateAuthorityDetails.tsx";
import { TrustSection } from "./TrustSection.tsx";

/**
 * The organization's certificate authority: what the servers of its customer
 * services and customer modules trust, and the certificate to copy or
 * download. The platform never shows its key. Never recorded.
 *
 * @param props Whether it is open.
 * @returns The dialog.
 */
export function CertificateAuthorityDialog({
  open,
  onOpenChange,
}: ICertificateAuthorityDialogProps): JSX.Element {
  const t = useRegistryText();
  const returnFocus = useDialogReturnFocus();
  return (
    <NeverRecord>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent size="lg" {...returnFocus}>
          <DialogHeader>
            <DialogTitle>{t.fixed("authorityPageTitle")}</DialogTitle>
            <DialogDescription>{t.fixed("authorityPageDescription")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="pt-4">
            <TrustSection />
            <CertificateAuthorityDetails />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
