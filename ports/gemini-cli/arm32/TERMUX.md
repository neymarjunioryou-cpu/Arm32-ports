# Gemini CLI for Termux ARM32

This project packages the official Gemini CLI npm release for native Android Termux on 32-bit ARM devices.

**This is an independent compatibility package, not an official Google release or a modified Gemini CLI fork.** The CLI itself comes from the upstream npm package. The Termux build repacks that package after removing its optional native modules.

## Target

- Environment: native Termux on Android, not Debian/proot.
- CPU userspace: Android ARM32 / armeabi-v7a.
- Runtime: Node.js 20 or newer. Termux nodejs-lts is recommended.
- Interface: upstream Ink terminal UI.
- Build source: the current stable @google/gemini-cli package from npm at workflow time.

## Access requirements

The npm package's current published readme states that Gemini CLI is for Gemini Code Assist Standard/Enterprise and Code Assist for GitHub on Google Cloud. It says free individual access and Google AI plans moved to a different CLI. Check the [current upstream package page](https://www.npmjs.com/package/@google/gemini-cli) before installing; a working ARM32 binary does not grant model access or a free quota.

## Download

1. Open the [successful GitHub Actions build #53038918586](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/53038918586).
2. Scroll to **Artifacts** and download **Gemini-CLI-Termux-ARM32-Installer**.
3. Save the ZIP in Android Downloads.

The artifact is approximately 25 MB and expires on January 30, 2027. To create a fresh package after expiry, open the [workflow](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/gemini-cli-termux-arm32.yml), select branch gemini-cli/termux-arm32, and run it manually.

## Install

Run in native Termux:

    pkg update
    pkg install nodejs-lts unzip -y
    termux-setup-storage

    mkdir -p ~/gemini-cli-arm32
    unzip -o ~/storage/downloads/Gemini-CLI-Termux-ARM32-Installer.zip -d ~/gemini-cli-arm32
    cd ~/gemini-cli-arm32
    bash install.sh

The installer checks the Termux prefix and Node.js version, then installs the bundled upstream npm tarball globally into Termux. It does not need root, proot, a PC, or a separate desktop Linux distribution.

## Run

    gemini

On first launch, follow Gemini CLI's own sign-in flow. Provider availability, regional eligibility, and quotas are controlled by Google and your account.

Useful checks:

    gemini --version
    gemini --help

Start Gemini from the directory you want it to work in. Review proposed file edits and shell commands before approving them.

## ARM32 compatibility choices

The build removes upstream optionalDependencies from the npm package manifest before repacking it. This excludes optional native modules such as @lydell/node-pty and @github/keytar, whose platform builds are not supplied as Android ARM32 binaries by this project.

The upstream shell tool documents a child_process fallback when node-pty is unavailable. Ordinary non-interactive shell commands can therefore work, but interactive terminal programs that require a PTY are not supported by this package. This is a real limitation, not a feature claim.

The upstream Bash parser uses WebAssembly assets bundled by Gemini CLI; it does not require a native ARM32 tree-sitter addon.

## Uninstall

From the extracted package directory in Termux:

    bash uninstall.sh

Or use npm directly:

    npm uninstall -g @google/gemini-cli

Uninstall removes the CLI package but deliberately leaves ~/.gemini untouched so your settings and authentication data are not deleted.

## Troubleshooting

### Node.js version is too old

    pkg update
    pkg install nodejs-lts -y
    node --version

Gemini CLI requires Node.js 20 or newer.

### gemini: command not found

Close and reopen the Termux session, then run:

    hash -r
    command -v gemini

Confirm that $PREFIX/bin is in PATH.

### A shell command needs an interactive terminal

The ARM32 package omits node-pty. Commands that need a full pseudo-terminal, such as terminal editors or interactive REPLs, may not work through Gemini CLI's shell tool. Normal non-interactive commands use the upstream fallback.

### Authentication or model access fails

Check the normal sign-in flow, network connectivity, account eligibility, and Google's current Gemini CLI access rules. Do not share OAuth tokens, API keys, or files from ~/.gemini in issue reports.

## Verification status

GitHub Actions run [53038918586](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/53038918586) passed the CI package build and smoke tests. The Linux CI runner is not an Android Bionic ARM32 phone. The artifact has not yet been verified on a real Termux ARM32 device. Native PTY support is not included.
