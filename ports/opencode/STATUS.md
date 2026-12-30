# OpenCode ARM32 port assessment

- Upstream: https://github.com/anomalyco/opencode
- Upstream repository: `anomalyco/opencode`
- Inspected ref: `dev`
- Inspected upstream package version: `2.7.0`
- Status: **Investigating; no ARM32 build verified yet**

## Target

Produce a reproducible OpenCode build for 32-bit ARM Linux (`armhf`) and, where feasible, Android's 32-bit userspace (`armeabi-v7a`). This is an independent compatibility port, not an official OpenCode release.

## Initial findings

1. The inspected upstream root declares Bun `1.4.4` as its package manager and uses Bun for development, scripts, and packaging.
2. The CLI package has both a standard Bun build script and a `build:node` script. The Node.js build path is the first candidate to investigate rather than assuming Bun itself can run on ARM32.
3. The core package already has conditional implementations for Node and Bun for several subsystems, including SQLite, PTY, persistent PTY binaries, filesystem operations, image processing, TLS, and WebSockets.
4. The inspected dependency manifests list prebuilt native packages for x86-64 and ARM64, but no obvious ARM32 variants for several important components. These include PTY, filesystem watching, and FFI-related packages.
5. The desktop application is a separate target. The first milestone is the CLI and headless server, not desktop packaging.

## Main blockers

- Determine whether the current CLI's Node build path can run on 32-bit ARM Node.js.
- Audit native addons and optional binary dependencies for ARM32 availability or source-build fallbacks.
- Verify terminal UI dependencies and PTY support on Linux ARM32.
- Check SQLite, filesystem watching, image processing, compression, and FFI paths.
- Keep Linux ARM32 and Android Termux as separate targets; Android's Bionic environment is not interchangeable with Debian/glibc `armhf`.

## Milestones

- [ ] Pin an upstream commit and record its source layout.
- [ ] Build the unmodified Node-targeted CLI on 32-bit ARM Linux.
- [ ] Replace or compile unsupported native dependencies.
- [ ] Validate `--help`, provider configuration, model listing, and a basic coding session.
- [ ] Test the headless server independently of the TUI.
- [ ] Add a Termux-specific compatibility layer after the Linux `armhf` baseline works.
- [ ] Publish reproducible build scripts and test results.

## Acceptance criteria

Dependency installation or TypeScript compilation alone does not count as a successful port. The port must produce a runnable ARM32 artifact and pass documented smoke tests on a real ARM32 environment.

## Notes

This assessment is based on the upstream `dev` branch manifests and README inspected during initial triage. Re-check upstream before implementation because the dependency graph and build scripts can change.
