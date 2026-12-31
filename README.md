# ARM32 Ports

Making incompatible open-source projects work on 32-bit ARM devices.

## OpenCode — Termux ARM32 phone build

**Status: COMPLETE — native Termux ARM32 browser-backed build**

The OpenCode port now produces a native Termux **Android ARM32 / `armeabi-v7a` / Bionic** package. It includes the OpenCode Node.js CLI/server bundle and the upstream Rune Web interface, so OpenCode can be used from a phone browser.

- **Download:** [OpenCode-Termux-ARM32-Phone-UI.zip](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958)
- **Install and performance guide:** [PHONE-UI.md](ports/opencode/arm32/PHONE-UI.md)
- **Port status and limitations:** [STATUS.md](ports/opencode/STATUS.md)
- **Implementation:** [opencode/arm32-node-port branch](https://github.com/neymarjunioryou-cpu/Arm32-ports/tree/opencode/arm32-node-port)

### What is complete

- Android ARM32-targeted Node bundle.
- Embedded upstream Rune Web phone interface.
- Termux installer and `opencode` launcher.
- Browser pairing, local server, provider API and web asset smoke tests in GitHub Actions.
- CLI commands such as `opencode --help`, `opencode models`, and `opencode run`.

### Important scope

This completion status applies to the **native Termux ARM32 browser UI + CLI/server package**. The native OpenTUI terminal renderer and PTY-backed terminal panel are not ported. A separate Debian/Linux `armhf` build is also not claimed as complete. See the status report for the exact validation boundary.

## Download

Open the [successful GitHub Actions run](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958), scroll to **Artifacts**, and download **OpenCode-Termux-ARM32-Phone-UI**. GitHub workflow artifacts are temporary; the build used a 14-day retention period. If it has expired, open [Actions](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/opencode-termux-arm32.yml), choose the `opencode/arm32-node-port` branch, select **Run workflow**, and download the artifact from the new successful run.

See [PHONE-UI.md](ports/opencode/arm32/PHONE-UI.md) for device requirements, copy-paste Termux installation, launch, troubleshooting, and performance tips.
