# @fundusstack/tsconfig

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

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

- 061a552: The package moves from `tooling/tsconfig` to `packages/tsconfig` in the
  repository, because other repositories extend its configurations. Its name
  and its configurations stay the same; consumers change nothing.

## 0.1.1

### Patch Changes

- 8277f07: The package is checked with publint before it is published.

## 0.1.0

### Minor Changes

- 3c649ba: First release on GitHub Packages: shared TypeScript configurations (`@funduslabs/tsconfig`) and the `Principal`, `Session` and `AuthMethod` contracts, the `AuthProvider` extension point and role-based policies (`definePolicy`) (`@funduslabs/auth`).
