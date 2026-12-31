# ARM32 Ports

Making incompatible open-source projects work on 32-bit ARM devices.

## OpenCode — Termux ARM32 phone build

**Status: COMPLETE for the native Android Termux ARM32 browser-backed CLI/server package.**

The OpenCode port now has a packaged Node.js CLI/server and the upstream Rune Web browser interface for Android `armeabi-v7a` devices running native Termux.

- **Implementation branch:** [`opencode/arm32-node-port`](https://github.com/neymarjunioryou-cpu/Arm32-ports/tree/opencode/arm32-node-port)
- **Download build:** [GitHub Actions run #52982215958](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958) — download the `OpenCode-Termux-ARM32-Phone-UI` artifact.
- **Install, requirements, launch and low-lag settings:** [Phone UI guide](https://github.com/neymarjunioryou-cpu/Arm32-ports/blob/opencode/arm32-node-port/ports/opencode/arm32/PHONE-UI.md)
- **Detailed status and limitations:** [Port status](https://github.com/neymarjunioryou-cpu/Arm32-ports/blob/opencode/arm32-node-port/ports/opencode/STATUS.md)

The guide includes exact Termux commands, browser requirements, how to re-run the build if the temporary Actions artifact expires, and renderer settings to test for better mobile performance.

### Completion scope

Completed: native Termux ARM32/Bionic bundle, upstream browser UI assets, installer/launcher, local authenticated server, browser pairing, CLI commands, and GitHub Actions smoke tests for the CLI/server/provider/browser assets.

Not included: native Android ARM32 OpenTUI renderer, native PTY-backed terminal panel, and a separate Debian/Linux `armhf` package. Browser rendering speed varies by phone, browser and GPU; smooth 60 FPS is not guaranteed.

GitHub Actions artifacts are temporary. To create a fresh package, open the [phone UI workflow](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/opencode-termux-arm32.yml), select branch `opencode/arm32-node-port`, and use **Run workflow**.
