# OpenCode ARM32 port assessment

- Upstream: https://github.com/anomalyco/opencode
- Upstream repository: `anomalyco/opencode`
- Inspected ref: `dev`
- Inspected upstream package version: `2.7.0`
- Status: **Investigating; no ARM32 build verified yet**

## Target

Produce two reproducible OpenCode builds: (1) Linux ARM32 (`armhf`, glibc) and (2) native Android Termux ARM32 (`armeabi-v7a`, Bionic). These are independent compatibility targets, not an official OpenCode release.

## Initial findings

1. The inspected upstream root declares Bun `1.4.4` as its package manager and uses Bun for development, scripts, and packaging.
2. The CLI package has both a standard Bun build script and a `build:node` script. The Node.js build path is the first candidate to investigate rather than assuming Bun itself can run on ARM32.
3. The core package already has conditional implementations for Node and Bun for several subsystems, including SQLite, PTY, persistent PTY binaries, filesystem operations, image processing, TLS, and WebSockets.
4. The inspected dependency manifests list prebuilt native packages for x86-64 and ARM64, but no obvious ARM32 variants for several important components. These include PTY, filesystem watching, and FFI-related packages.
5. The desktop application is a separate target. The first milestone is the CLI and headless server, not desktop packaging.

## Target separation

| Target | Runtime / ABI | Required validation |
|---|---|---|
| Debian ARM32 | Node.js on Linux `armhf`, glibc | Build and run inside 32-bit Debian; validate native addons and CLI/server |
| Native Termux ARM32 | Termux Node.js on Android `armeabi-v7a`, Bionic | Build and run directly in Termux, outside proot; validate Bionic-compatible addons and Android filesystem/process behavior |

Do not reuse Debian `.so` files in Termux. A Linux `armhf` ELF linked against glibc is not a native Termux binary. Portable JS/TS patches may be shared, but native modules and helper executables need target-specific builds or safe fallbacks.

## Main blockers

- Determine whether the current CLI's Node build path can run on 32-bit ARM Node.js.
- Audit native addons and optional binary dependencies for ARM32 availability or source-build fallbacks.
- Verify terminal UI dependencies and PTY support on Linux ARM32.
- Check SQLite, filesystem watching, image processing, compression, and FFI paths.
- Keep Linux ARM32 and Android Termux as separate targets; Android's Bionic environment is not interchangeable with Debian/glibc `armhf`.
- For Termux, verify Node.js ABI, N-API compatibility, Bionic linker behavior, Android process spawning, shared-storage permissions, and availability of helper tools without relying on proot.

## Milestones

- [ ] Pin an upstream commit and record its source layout.
- [ ] Build the unmodified Node-targeted CLI on 32-bit ARM Linux.
- [ ] Run the Node-targeted CLI directly in native Termux ARM32.
- [ ] Replace or compile unsupported native dependencies.
- [ ] Validate `--help`, provider configuration, model listing, and a basic coding session.
- [ ] Test the headless server independently of the TUI.
- [ ] Add and test a Termux-specific compatibility layer; do not assume the Debian build works on Android.
- [ ] Publish reproducible build scripts and test results.

## Acceptance criteria

Dependency installation or TypeScript compilation alone does not count as a successful port. The port must produce a runnable ARM32 artifact and pass documented smoke tests on a real ARM32 environment.

## Notes

An initial experimental overlay exists at `ports/opencode/arm32/apply.mjs`, but it is not safe to run yet: it assumes Linux/glibc in places that also affect native Termux, and it has not been validated against a complete upstream checkout. Use the read-only native Termux preflight at `ports/opencode/arm32/termux-preflight.mjs` first. The preflight is not an OpenCode runtime test. The two targets remain unverified. This assessment is based on the upstream `dev` branch inspected during initial triage; pin a commit before publishing reproducible builds.
