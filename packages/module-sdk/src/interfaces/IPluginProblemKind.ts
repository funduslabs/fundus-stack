/**
 * What a failed check of the host means: `module_defective` the module is
 * completely off, `plugin_ignored` one plugin is not used, `first_plugin_used`
 * an extension point for exactly one plugin has several and uses the first.
 */
export type IPluginProblemKind = "module_defective" | "plugin_ignored" | "first_plugin_used";
