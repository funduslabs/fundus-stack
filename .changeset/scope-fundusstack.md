---
"@fundusstack/api-client": minor
"@fundusstack/approvals": minor
"@fundusstack/authz": minor
"@fundusstack/config": minor
"@fundusstack/core": minor
"@fundusstack/events-server": minor
"@fundusstack/manifest": minor
"@fundusstack/module-sdk": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/pseudonymization": minor
"@fundusstack/secrets-azure-key-vault": minor
"@fundusstack/secrets-vault": minor
"@fundusstack/secrets": minor
"@fundusstack/server": minor
"@fundusstack/ui": minor
"@fundusstack/storybook": minor
"@fundusstack/testing": minor
"@fundusstack/tsconfig": minor
---

**Breaking:** the packages move from `@funduslabs` on GitHub Packages to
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
