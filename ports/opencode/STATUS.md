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

The previous experimental patch was disabled with a safety guard at `ports/opencode/arm32/apply.mjs`; it must not be used to modify an OpenCode checkout. Use the read-only native Termux preflight at `ports/opencode/arm32/termux-preflight.mjs` first. The preflight is not an OpenCode runtime test. The two targets remain unverified. This assessment is based on the upstream `dev` branch inspected during initial triage; pin a commit before publishing reproducible builds.
## Native Termux preflight result (2026-12-30)

A read-only preflight was run directly in native Termux on an ARM32 Android userspace.

- Node.js: 24.24.0
- Node reports `process.platform=android`, `process.arch=arm`
- Android ABI: `armeabi-v7a`; zygote: `zygote32`
- Node-API: 10; module ABI: 137
- `node:sqlite` and `node:sea` are importable; `node:ffi` is unavailable
- Termux `git`, `rg`, `make`, `clang`, and Python are present; Bun is absent
- Approximately 10.06 GB was available at the preflight path
- The listed native packages were not resolvable from the preflight script's location. This only establishes that they were not installed there; it does not prove they cannot be built for Android ARM32.

### Consequences

1. Upstream's inspected Node target list accepts `darwin`, `linux`, and `win32`, not `android`. Its target resolver therefore needs an explicit Android/Bionic target rather than treating Termux as Linux/glibc.
2. The upstream `build:node` script is itself launched through Bun, while Bun is absent in the tested Termux environment. The Node runtime alone is not sufficient to run the upstream build script.
3. The current Node artifact builder pins Node `26.4.0`; the tested Termux runtime is Node `24.24.0`. We must separately establish whether the app bundle can be run on Node 24 or provide a compatible Node 26 Android ARM32 runtime. Do not attempt to download a Linux ARM32 Node binary for Termux.
4. The upstream CLI target currently expects native PTY, watcher, FFF, and FFI packages. Termux needs Android/Bionic builds or code paths that safely avoid those dependencies.
5. The preflight confirms the device/runtime identity only. **No OpenCode source build or runtime test has passed yet.**

Next milestone: create a Termux-specific Node 24 development/test path that bypasses the Bun-only release builder, then progressively disable or replace unsupported native components. Keep the Debian ARMHF path separate.
## First native Termux bundle attempt

- Added `ports/opencode/arm32/termux-overlay.mjs`, a guarded source overlay that adds an `android-arm` bundle target, skips target-specific native assets that are not available for Android ARM32, uses Node 24 syntax targeting, and makes the Node PTY loader fail with an explicit unsupported-target message instead of crashing at import time.
- Added `.github/workflows/opencode-termux-arm32.yml` to build the bundle on GitHub-hosted Linux with Bun, then package the JavaScript bundle and assets for direct execution by Termux Node.
- This is an experimental headless/CLI smoke-test path. It does not implement Android PTY, interactive TUI, native FFI, or a native filesystem watcher.
- CI run triggered by commit `d7a1a338598031e8841331b5fe5b78687f34d710`; run ID `52745322777`. Build status must be checked before distributing an artifact.
- Do not call this a working port until the workflow succeeds and the artifact passes `node ./opencode.mjs --help` on the actual Termux device.


## Latest native Termux bundle CI attempt

- First run: `52745322777` failed during app-archive creation because the Rune desktop web bundle was not built. Dependency installation and the guarded Android ARM32 overlay both completed.
- Upstream `packages/cli/script/build-node.ts` supports `--skip-web-ui`, which creates an empty app archive for headless builds. The workflow now passes this flag (porting-repo commit `c7a4d0b509d332024d82b3285add40156e817006`).
- Retry run: `52745858123`; status was in progress at last check. No artifact or Termux runtime success has been confirmed yet.


## CLI packaging and validation update (2026-12-30)

- The existing headless bundle was confirmed on the user's Termux device to run the CLI help/model commands, start the local server, and complete a model request through OpenRouter Free. This is real-device evidence for the headless command path, not for the interactive TUI.
- The Android ARM32 workflow now packages an installer that places the bundle under `~/.local/opt/opencode-termux-arm32` and installs an `opencode` launcher into Termux's `$PREFIX/bin`.
- The launcher prints a clear explanation when invoked without arguments rather than entering the unsupported OpenTUI renderer. CLI subcommands are passed through to the bundled Node program.
- CI now smoke-tests version, help, model listing, and authenticated headless server startup before uploading the artifact.
- The OpenTUI native renderer remains unsupported: upstream currently has no Android ARM32 native asset variant. PTY, native watcher, FFF, and FFI integrations are omitted. This package must not be described as having a working interactive TUI.
- The first expanded smoke-test run (`52759662639`) failed because its model-list assertion incorrectly expected the literal string `openrouter`; this was corrected to validate non-empty model output. The follow-up run (`52759731546`) completed successfully, including version, help, model-list, authenticated server-startup checks, package assembly, and artifact upload. Artifact ID: `18245380362`; SHA-256: `8d7c95f152a2cec438b0978db2cf043a35bf0fbb67fc91beeeeee6cca77d5a95`; expires 2027-01-13. CI runs on a Linux x64 host, so it validates the generated JS CLI bundle and server behavior, not native execution on Android ARM32 hardware.


## Phone-first browser UI milestone (2026-12-31)

- The first bundle did not include the browser client because its build explicitly used `--skip-web-ui`; serving that package could not provide the normal OpenCode UI.
- The phone UI path now builds the upstream Rune Web app for `wasm32-unknown-unknown`, embeds its `app-archive.bin` into the Node bundle, and tests the server's static assets and pairing endpoint.
- Added `ports/opencode/arm32/opencode-phone.sh`: the default `opencode` command starts a loopback-only server, creates a short-lived pairing link through `POST /api/pair`, and opens the link with Termux's Android URL handler. Passing CLI arguments still dispatches to the bundled OpenCode CLI.
- Added `ports/opencode/arm32/install-phone-ui.sh` and `PHONE-UI.md` for installation and limitations.
- Upstream Rune Web includes the session composer slash-command implementation and provider/model settings pages. This is the upstream interface, not a separately mocked front end.
- Native OpenTUI/PTY remains unavailable on Android ARM32. The browser interface does not make those native terminal components available; shell/terminal panels requiring PTY may not work.
- Browser runtime compatibility requires JSPI-capable WebAssembly support. The generated app must be tested in the phone's own browser.
- GitHub Actions run `52982215958` is the first build attempt with the complete Rune Web embedded. Its current state at the time this note was added: Rune Web compilation in progress. No phone-ready artifact or Android runtime test has yet been confirmed.
