// Script 1 of 02-inventory.md § 6 — NOT YET WRITTEN: a stub, so docs-and-drift.test.mjs is seen to fail
// (12-17: it does, 0 pass, 1 fail). The design the test holds, for the next go:
//   analyzeDocsAndDrift({ houseDir, projectsDir }) ->
//   houseDocs   {root, templates, interface, hooks, checks}: each {files: {name: {bytes, lines}}, bytes, lines}
//   startReads  per repo {bytes, parts, whole}: house-style AGENTS.md + STATUS.md § Now (to the next
//               "## "); a project also PROJECT_MANIFEST.md's heading lines; whole = its root docs' sizes
//   driftShared per house project from `bash check-shared.sh <projectsDir>` (exit 1 ignored):
//               {differs, behind ('H8 of H9'), files (".. differs from the template"), textDiffLines};
//               driftSharedSummary {projects, differing, byFile}; excluded projects left out
//   driftStructure per project per template file: {missing: template ##/### headings absent
//               (placeholders like <Project> stripped, case ignored), extra: count of its own}
//   driftManifest per project: backticked tokens in PROJECT_MANIFEST.md with a known extension or a
//               trailing / (no space, <, *, :, http), found if any file path equals or ends with it
//               (node_modules, .git, build, dist, .gradle, test-results skipped); npm scripts named
//               (`npm run x`, `npm test`, `npm start`) in the manifest, DEVELOPMENT.md and AGENTS.md
//               against package.json -> {pathsNamed, pathsMissing (<= 20), npmScriptsNamed, npmScriptsMissing}
//   rules       standing rules of templates/AGENTS.md (§ Standing rules to the next heading,
//               "N. **title**"): {n, title, words, toolFiles: hook and check files naming /\brule N\b/i,
//               sorted}; summary {rules, namedByATool, words}
//   Output data/docs-and-drift.json; repo-relative names only.
export function analyzeDocsAndDrift() { return {}; }
