import {
  Button,
  CodeBlock,
  CopyButton,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IProductReasonButtonProps } from "../interfaces/IProductReasonButtonProps.ts";

/**
 * "Show Reason": opens the platform's technical reason, to read and to
 * copy for the operator; the platform says it in English.
 *
 * @param props The reason and what can be done.
 * @returns The button and its dialog.
 */
export function ProductReasonButton({ reason, hint }: IProductReasonButtonProps): JSX.Element {
  const t = useRegistryText();
  const { language } = useHost().i18n;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="shrink-0">
          {t("productsShowReason")}
        </Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{t("productsReason")}</DialogTitle>
          <DialogDescription>{hint}</DialogDescription>
        </DialogHeader>
        <DialogBody className="pb-6">
          <div className="relative">
            <CodeBlock
              code={reason}
              isCopyable={false}
              lang={language === "en" ? undefined : "en"}
              className="wrap-anywhere whitespace-pre-wrap"
            />
            <CopyButton value={reason} label={t("productsCopyReason")} className="absolute top-2 right-2" />
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
