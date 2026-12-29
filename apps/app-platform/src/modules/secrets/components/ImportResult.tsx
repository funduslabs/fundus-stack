import { Alert, Button, DescriptionList, DialogBody, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IImportResultProps } from "../interfaces/IImportResultProps.ts";

/**
 * Which secrets an import created, replaced and left alone, by name.
 *
 * @param props The result and what closes the dialog.
 * @returns The lists.
 */
export function ImportResult({ result, onDone }: IImportResultProps): JSX.Element {
  const t = useSecretsText();
  const lists = [
    { key: "created", term: t.fixed("importCreated"), names: result.created },
    { key: "replaced", term: t.fixed("importReplaced"), names: result.replaced },
    { key: "skipped", term: t.fixed("importSkipped"), names: result.skipped },
  ];
  const items = lists
    .filter(({ names }) => names.length > 0)
    .map(({ key, term, names }) => ({
      key,
      term: (
        <>
          {term}
          {` (${names.length})`}
        </>
      ),
      details: <span className="font-mono break-all">{names.join(", ")}</span>,
    }));
  return (
    <>
      <DialogBody className="flex flex-col gap-6">
        <Alert tone="success" title={t.fixed("importResult")} />
        <DescriptionList items={items} />
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={onDone}>
          {t.fixed("importDone")}
        </Button>
      </DialogFooter>
    </>
  );
}
