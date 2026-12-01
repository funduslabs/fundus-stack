/**
 * @file pnpm hooks. openapi-typescript drives the TypeScript 5 compiler API,
 * which TypeScript 7 no longer offers, so it gets its own TypeScript 5
 * instead of resolving its peer to the stack's compiler.
 */
module.exports = {
  hooks: {
    /** Turns the TypeScript peer of openapi-typescript into its own dependency. */
    readPackage(manifest) {
      if (manifest.name === "openapi-typescript") {
        delete manifest.peerDependencies?.typescript;
        manifest.dependencies = { ...manifest.dependencies, typescript: "5.9.3" };
      }
      return manifest;
    },
  },
};
