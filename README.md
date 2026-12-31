# ARM32 Ports

Making incompatible open-source projects work on 32-bit ARM devices.

## Gemini CLI — Termux ARM32 package

**Status: packaging branch added; CI and native-phone verification pending.**

This project packages the official Gemini CLI npm distribution for native Android Termux on ARM32 devices. It is maintained separately from the OpenCode port.

- **Implementation branch:** [gemini-cli/termux-arm32](https://github.com/neymarjunioryou-cpu/Arm32-ports/tree/gemini-cli/termux-arm32)
- **Build workflow:** [Gemini CLI Termux ARM32](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/gemini-cli-termux-arm32.yml)
- **Termux installation guide:** [TERMUX.md](https://github.com/neymarjunioryou-cpu/Arm32-ports/blob/gemini-cli/termux-arm32/ports/gemini-cli/arm32/TERMUX.md)
- **Port status and limitations:** [STATUS.md](https://github.com/neymarjunioryou-cpu/Arm32-ports/blob/gemini-cli/termux-arm32/ports/gemini-cli/STATUS.md)

The build strips optional native modules and uses Node.js 20+. The upstream child-process shell fallback is available, but PTY-dependent interactive commands are not part of this build. Android Bionic ARM32 device verification is still required. The current npm package also states that its supported access is Code Assist Standard/Enterprise; free individual access moved to a different CLI.

## OpenCode — Termux ARM32 phone build

**Status: COMPLETE for the native Android Termux ARM32 browser-backed CLI/server package.**

The OpenCode port now has a packaged Node.js CLI/server and the upstream Rune Web browser interface for Android armeabi-v7a devices running native Termux.

- **Implementation branch:** [opencode/arm32-node-port](https://github.com/neymarjunioryou-cpu/Arm32-ports/tree/opencode/arm32-node-port)
- **Download build:** [GitHub Actions run #52982215958](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958) — download the OpenCode-Termux-ARM32-Phone-UI artifact.
- **Install, requirements, launch and low-lag settings:** [Phone UI guide](https://github.com/neymarjunioryou-cpu/Arm32-ports/blob/opencode/arm32-node-port/ports/opencode/arm32/PHONE-UI.md)
- **Detailed status and limitations:** [Port status](https://github.com/neymarjunioryou-cpu/Arm32-ports/blob/opencode/arm32-node-port/ports/opencode/STATUS.md)

The guide includes exact Termux commands, browser requirements, how to re-run the build if the temporary Actions artifact expires, and renderer settings to test for better mobile performance.

### Completion scope

Completed: native Termux ARM32/Bionic bundle, upstream browser UI assets, installer/launcher, local authenticated server, browser pairing, CLI commands, and GitHub Actions smoke tests for the CLI/server/provider/browser assets.

Not included: native Android ARM32 OpenTUI renderer, native PTY-backed terminal panel, and a separate Debian/Linux armhf package. Browser rendering speed varies by phone, browser and GPU; smooth 60 FPS is not guaranteed.

GitHub Actions artifacts are temporary. To create a fresh package, open the [phone UI workflow](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/opencode-termux-arm32.yml), select branch opencode/arm32-node-port, and use **Run workflow**.
