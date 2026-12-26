# @fundusstack/config

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.4.14

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 0.4.13

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 0.4.12

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 0.4.11

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 0.4.10

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 0.4.9

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.4.8

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.4.7

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.4.6

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.4.5

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.4.4

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.4.3

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.4.2

### Patch Changes

- 18a9249: `loadFundusConfig` checks that the YAML document is a mapping with a type guard instead of a type assertion (07 Code style § 7.7 (5)). Behaviour does not change.
- Updated dependencies [6a740dd]
  - @fundusstack/core@0.10.3

## 0.4.1

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.4.0

### Minor Changes

- 247031e: Breaking: names and types follow 07 Code style § 7.6 and § 7.7. `LoadFundusConfigInput` is now `ILoadFundusConfigArgs`, and its properties are `readonly`.

## 0.3.7

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.3.6

### Patch Changes

- f4a0439: The source files lie in the folders of 07 Code style § 7.2 (`config/`, `schemas/`, `services/`). The public API is unchanged.

## 0.3.5

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.3.4

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.3.3

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.3.2

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.3.1

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.3.0

### Minor Changes

- b55722d: Breaking: `loadFundusConfig(input)` returns an `IResult` instead of throwing a `FundusError`. Its error is an `IError`
  with the code `invalid_config` whose `detail` lists every problem; the error of the file system or the YAML parser is
  its `cause`. A file that is no valid YAML is now reported this way too.

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

## 0.2.0

### Minor Changes

- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 849f115: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
  - @fundusstack/core@0.3.0

## 0.1.2

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 0.1.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1

## 0.1.0

### Minor Changes

- 17aff19: Add `@funduslabs/config`: `loadFundusConfig` reads one section of `fundus.config.yaml` with `${env:…}` and `${file:…}` references, `durationSchema` and `parseDuration` read durations such as `10m`.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
