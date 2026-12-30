#!/usr/bin/env node
/**
 * Safety guard: the experimental ARM32 patch is disabled until its source
 * transformations are validated against a pinned upstream checkout.
 *
 * Do not use this file to patch an OpenCode checkout yet.
 * Run termux-preflight.mjs first; see TERMUX-TEST.md.
 */
console.error([
  "OpenCode ARM32 patch application is currently disabled.",
  "The earlier overlay has unverified Linux/glibc assumptions and is not safe for native Termux/Bionic.",
  "Run ports/opencode/arm32/termux-preflight.mjs first.",
  "No OpenCode source files were changed."
].join("\n"))
process.exit(1)
