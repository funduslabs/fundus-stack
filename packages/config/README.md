# @fundusstack/config

Loads the section of `fundus.config.yaml` that a deployable owns and validates it with the deployable's own zod schema. Secrets are never
in the file, only referenced.

| Export                  | Purpose                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `loadFundusConfig`      | `loadFundusConfig({ schema, section, path?, environment? })`; fails fast with `FundusError` `invalid_config` |
| `durationSchema`        | zod schema for durations such as `500ms`, `30s`, `10m`, `8h`, `30d`, `1h30m`; parses to milliseconds         |
| `parseDuration`         | The same conversion as a function; `undefined` for anything that is not a duration                           |
| `LoadFundusConfigInput` | The input type of `loadFundusConfig`                                                                         |

The file is `FUNDUS_CONFIG`, or `fundus.config.yaml` in the working
directory. A string that is exactly `${env:NAME}` or `${file:/path}` is
replaced by the environment variable or the file's content.

```yaml
platform:
  mail:
    password: "${env:SMTP_PASSWORD}"
  durations:
    signInCode: 10m
```

The schema of each section belongs to its deployable for now; the shared
schema of the whole file follows with the configuration contract.

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/config`, as its consumers do.
