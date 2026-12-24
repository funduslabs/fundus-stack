import { FlaskConical } from "lucide-react";
import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IFeatureOffInDemoProps } from "../interfaces/IFeatureOffInDemoProps.ts";
import { Alert } from "./Alert.tsx";
import { Button } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";

/**
 * What stands in place of a feature that is off because the organization is
 * a demo: an explanation and, when the installation names an address, the
 * link "Talk to us".
 *
 * @param props See {@link IFeatureOffInDemoProps}.
 * @returns The explanation, centred for a page or as a message within other content.
 */
export function FeatureOffInDemo({
  feature,
  contactUrl,
  variant = "page",
  ...props
}: IFeatureOffInDemoProps): JSX.Element {
  const t = useUiTranslation();
  const title =
    feature === undefined ? t("featureOffInDemo.title") : t("featureOffInDemo.titleOf", { feature });
  const contact = contactUrl !== undefined && (
    <Button asChild size={variant === "page" ? "md" : "sm"}>
      <a href={contactUrl} target="_blank" rel="noopener noreferrer">
        {t("featureOffInDemo.contact")}
      </a>
    </Button>
  );
  if (variant === "inline") {
    return (
      <Alert title={title} actions={contact} {...props}>
        {t("featureOffInDemo.description")}
      </Alert>
    );
  }
  return (
    <EmptyState
      icon={<FlaskConical />}
      title={title}
      description={t("featureOffInDemo.description")}
      actions={contact}
      {...props}
    />
  );
}
