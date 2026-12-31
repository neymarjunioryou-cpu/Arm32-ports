# Gemini CLI ARM32 port status

**Status: Linux CI package passed; native Android ARM32 device verification pending.**

## Project

Package the official Gemini CLI npm release for native Android Termux on ARM32 devices. This is a separate project from the OpenCode port and does not replace or modify it.

- Project path: ports/gemini-cli/arm32/
- Implementation branch: [gemini-cli/termux-arm32](https://github.com/neymarjunioryou-cpu/Arm32-ports/tree/gemini-cli/termux-arm32)
- Pull request: [#4](https://github.com/neymarjunioryou-cpu/Arm32-ports/pull/4)
- Workflow: [Gemini CLI Termux ARM32](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/gemini-cli-termux-arm32.yml)
- Successful run: [#53038918586](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/53038918586)
- Artifact: Gemini-CLI-Termux-ARM32-Installer (about 25 MB; artifact expires January 30, 2027)
- Tested upstream npm version: 0.74.1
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

## CI result

GitHub Actions run [53038918586](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/53038918586) completed successfully. It checked Bash script syntax, resolved the stable npm package, adapted its manifest to omit optional native modules, repacked it, installed it on the runner, checked the bundled CLI JavaScript, ran gemini --version and gemini --help, checked native optional module absence, and uploaded the installer artifact.

Artifact metadata:
- Artifact ID: 18359324084
- Name: Gemini-CLI-Termux-ARM32-Installer
- Size: 25,049,435 bytes
- SHA-256: 76ce65a439daee19f536267b92fb7445608a4d54e866c5c5472ac660059c01e7
- Created: December 31, 2026
- Expires: January 30, 2027

CI ran on GitHub-hosted Linux. This validates packaging and upstream CLI startup on that runner; it does not establish Android Bionic ARM32 compatibility or prove Google sign-in and model requests on a phone. A native Termux test is still required before claiming device support.

## Access caveat

The current published npm package readme says this Gemini CLI package is for Gemini Code Assist Standard/Enterprise and Code Assist for GitHub on Google Cloud. It says free individual access and Google AI plans moved to a different CLI. Check the upstream package page for the latest entitlement requirements before relying on this port.

## Known limitations

- No Android ARM32 native node-pty binary is included.
- Interactive shell programs requiring a pseudo-terminal may not work.
- Optional keyring integration is omitted.
- Device memory, terminal rendering, clipboard behavior, and Android-specific process behavior need real-phone testing.
- Account access, regional eligibility, and quotas follow Google's current policies.
