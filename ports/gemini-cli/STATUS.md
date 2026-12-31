# Gemini CLI ARM32 port status

**Status: packaging pipeline under development; native Android ARM32 device verification pending.**

## Project

Package the official Gemini CLI npm release for native Android Termux on ARM32 devices. This is a separate project from the OpenCode port and does not replace or modify it.

- Project path: ports/gemini-cli/arm32/
- Implementation branch: [gemini-cli/termux-arm32](https://github.com/neymarjunioryou-cpu/Arm32-ports/tree/gemini-cli/termux-arm32)
- Workflow: [Gemini CLI Termux ARM32](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/gemini-cli-termux-arm32.yml)
- Upstream source: [google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli)
- Upstream package: [@google/gemini-cli on npm](https://www.npmjs.com/package/@google/gemini-cli)

## Port strategy

Gemini CLI is a Node.js/TypeScript monorepo. Its published npm package already contains the upstream bundled CLI and WebAssembly assets. This project repackages that official npm tarball with Termux install/uninstall scripts rather than rebuilding or forking the application source.

The workflow removes the npm package's optionalDependencies from a copy of the published package manifest before repacking. The installer then installs that adapted archive with Node.js 20+ and npm --omit=optional --ignore-scripts. The upstream shell tool supports falling back from node-pty to child_process; PTY-dependent interactive shell commands are therefore outside this port's supported scope.

## Target

| Item | Target |
|---|---|
| OS | Native Android Termux |
| ABI | armeabi-v7a / ARM32 |
| Runtime | Termux Node.js 20+ |
| UI | Upstream Ink terminal interface |
| Package | Gemini-CLI-Termux-ARM32-Installer |
| Native PTY | Not included |
| Debian/proot | Not a target |

## CI validation

The workflow resolves the current stable npm version when it runs, downloads that exact npm package, strips optional native dependencies from the adapted package manifest, installs it on the runner, and checks:

- The bundled CLI JavaScript exists and passes Node syntax checking.
- gemini --version succeeds and matches the selected upstream version.
- gemini --help succeeds.
- No PTY/keyring optional native modules were installed.
- The artifact contains the tested npm tarball and Termux scripts.

CI runs on GitHub-hosted Linux. This validates packaging and upstream CLI startup on the runner; it does not establish Android Bionic ARM32 compatibility or prove Google sign-in and model requests on a phone.

## Access caveat

The current published npm package readme says this Gemini CLI package is for Gemini Code Assist Standard/Enterprise and Code Assist for GitHub on Google Cloud. It says free individual access and Google AI plans moved to a different CLI. Check the upstream package page for the latest entitlement requirements before relying on this port.

## Known limitations

- No Android ARM32 native node-pty binary is included.
- Interactive shell programs requiring a pseudo-terminal may not work.
- Optional keyring integration is omitted.
- Device memory, terminal rendering, clipboard behavior, and Android-specific process behavior need real-phone testing.
- Account access, regional eligibility, and quotas follow Google's current policies.
