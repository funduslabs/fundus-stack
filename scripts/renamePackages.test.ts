import { strictEqual, throws } from "node:assert";
import { describe, it } from "node:test";
import { renameCatalog, renameDependencies, renameImports } from "./renamePackages.ts";

void describe("renameImports", () => {
  void it("replaces the path of an import", () => {
    strictEqual(
      renameImports('import { err, ok } from "@fundusstack/core";\nimport "@fundusstack/ui/styles.css";'),
      'import { err, ok } from "@fundusstack/platform-sdk/core";\nimport "@fundusstack/module-sdk/styles/styles.css";',
    );
  });

  void it("divides an import of a package that was split by what it imports", () => {
    strictEqual(
      renameImports('import {\n  type IMailMessage,\n  waitUntil as until,\n} from "@fundusstack/testing";'),
      'import { type IMailMessage } from "@fundusstack/testing-sdk/environment";\n' +
        'import { waitUntil as until } from "@fundusstack/testing-sdk/steps";',
    );
    strictEqual(
      renameImports('import type { IKeyRing, ISecretUri } from "@fundusstack/secrets";'),
      'import type { IKeyRing } from "@fundusstack/server-sdk/secrets";\n' +
        'import type { ISecretUri } from "@fundusstack/platform-sdk/secrets";',
    );
  });

  void it("refuses an export of the testing package it does not know", () => {
    throws(() => renameImports('import { nothing } from "@fundusstack/testing";'), /exports no nothing/);
  });

  void it("replaces mentions, by the name before them for a split package", () => {
    strictEqual(
      renameImports("/** `signWebhook` of\n * `@fundusstack/events-server`, on `@fundusstack/server`. */"),
      "/** `signWebhook` of\n * `@fundusstack/server-sdk/webhooks`, on `@fundusstack/server-sdk/http`. */",
    );
    strictEqual(
      renameImports("import.meta.resolve(`@fundusstack/testing/contract/${name}.feature`)"),
      "import.meta.resolve(`@fundusstack/testing-sdk/contract/${name}.feature`)",
    );
  });

  void it("replaces the path of a feature in the folder of the installed package", () => {
    strictEqual(
      renameImports('"node_modules/@fundusstack/testing/features/contract/system.feature"'),
      '"node_modules/@fundusstack/testing-sdk/features/contract/system.feature"',
    );
  });

  void it("leaves the names of other packages and is stable", () => {
    const text =
      'import a from "@fundusstack/server-sdk/http";\n// @fundusstack/service-platform, @fundusstack/build';
    strictEqual(renameImports(text), text);
  });

  void it("renames only what moved into the given packages", () => {
    strictEqual(
      renameImports('import { a } from "@fundusstack/server";\nimport { ok } from "@fundusstack/core";', {
        packages: ["platform-sdk"],
      }),
      'import { a } from "@fundusstack/server";\nimport { ok } from "@fundusstack/platform-sdk/core";',
    );
  });
});

void describe("renameDependencies", () => {
  void it("names each new package once, not in the devDependencies as well", () => {
    const manifest = {
      name: "@fundusstack/service-x",
      dependencies: {
        "@fundusstack/core": "catalog:",
        "@fundusstack/api-client": "catalog:",
        zod: "catalog:",
      },
      devDependencies: { "@fundusstack/tsconfig": "catalog:", "@fundusstack/testing": "catalog:" },
    };
    strictEqual(
      renameDependencies(JSON.stringify(manifest)),
      `${JSON.stringify(
        {
          name: "@fundusstack/service-x",
          dependencies: { "@fundusstack/platform-sdk": "catalog:", zod: "catalog:" },
          devDependencies: { "@fundusstack/testing-sdk": "catalog:" },
        },
        null,
        2,
      )}\n`,
    );
  });
});

void describe("renameCatalog", () => {
  void it("names each new package once and raises the entry of a package that stays, exact as it was", () => {
    const catalog = [
      "catalog:",
      '  "@fundusstack/core": ^0.21.0',
      '  "@fundusstack/mtls": ^0.6.10',
      '  "@fundusstack/server": ^0.32.2',
      '  "@fundusstack/module-sdk": 0.82.1',
      '  "@fundusstack/ui": 3.10.2',
    ];
    strictEqual(
      renameCatalog(catalog.join("\n"), { version: "^0.84.0" }),
      [
        "catalog:",
        '  "@fundusstack/platform-sdk": ^0.84.0',
        '  "@fundusstack/server-sdk": ^0.84.0',
        '  "@fundusstack/module-sdk": 0.84.0',
      ].join("\n"),
    );
  });
});
