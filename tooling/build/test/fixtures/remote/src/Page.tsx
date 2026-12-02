import { usePlatform } from "@funduslabs/module-sdk";

export default function Page() {
  const { i18n, principal } = usePlatform();
  return (
    <p data-testid="remote-page">
      {i18n.t("greeting", { name: principal.displayName, remote: "fundus_sample" })}
    </p>
  );
}
