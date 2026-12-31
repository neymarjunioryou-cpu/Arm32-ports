# OpenCode ARM32 port status

**Status: COMPLETED — native Termux ARM32 phone build**

## Completion scope

The **native Termux Android ARM32 browser-backed CLI/server package is built and CI-verified**. It provides the OpenCode Node.js bundle, the upstream Rune Web browser interface, a Termux installer/launcher, local authenticated server startup, and one-time browser pairing.

This does **not** mean every OpenCode subsystem has been ported. Native OpenTUI, native PTY terminal integration, and a separate Debian/Linux `armhf` build remain outside the completed scope.

## Target

| Item | Port target |
|---|---|
| OS environment | Native Android Termux, not proot |
| CPU ABI | Android `armeabi-v7a` / ARM32 |
| C library | Android Bionic |
| Runtime | Node.js 24-compatible bundle |
| UI | Upstream Rune Web app, served locally |
| Server binding | `127.0.0.1` |
| Package | `OpenCode-Termux-ARM32-Phone-UI.zip` |

Do not use Debian `armhf` native libraries or binaries in Termux. They target glibc, not Android Bionic.

## Deliverables

- `ports/opencode/arm32/termux-overlay.mjs` — guarded Android ARM32 build overlay.
- `ports/opencode/arm32/opencode-phone.sh` — phone launcher and authenticated local server startup.
- `ports/opencode/arm32/install-phone-ui.sh` — Termux installer.
- `ports/opencode/arm32/PHONE-UI.md` — download, requirements, installation, troubleshooting, and performance guide.
- `.github/workflows/opencode-termux-arm32.yml` — repeatable phone UI build and smoke tests.

The upstream Rune Web client is embedded in the bundle. This is not a separately mocked UI. The browser interface includes the upstream session/chat flow and provider/model settings.

## CI result

- Workflow run: [52982215958](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958)
- Result: **successful**
- Artifact: `OpenCode-Termux-ARM32-Phone-UI`
- Approximate ZIP size: 30 MB
- SHA-256: `9ac0a1df70ce3a03f2b3304eb4c0a78ba9b31bafaf0f09c06d0bced7d6e1c38b`
- Artifact retention: 14 days from upload (uploaded December 31, 2026; expected expiry January 14, 2027).

CI validates the Node bundle's version/help, model-list command, authenticated local server, browser asset delivery, pairing endpoint, and provider API. It runs on GitHub-hosted Linux x64, so it does not itself benchmark native Android frame rate or prove every Android browser/GPU combination.

## Device verification and performance

The bundle has been installed and used from a native Android ARM32 phone browser. The user reported that account/provider setup and free-model use worked. Severe browser rendering lag was also reported on a 4 GB device, so smooth performance is **not** claimed.

Recommended tuning is documented in [PHONE-UI.md](arm32/PHONE-UI.md): test **Settings → Appearance → Renderer → GPU**, fall back to **Auto** if GPU mode is unstable or slower, reload after changes, close heavy background apps/tabs, and keep sessions/workspaces focused.

## Known limitations

- Android ARM32 OpenTUI native renderer is not included.
- Native PTY-backed terminal panel is not included.
- Optional native FFI, watcher, and other unsupported native integrations are omitted or unavailable.
- Rune Web requires a current browser with WebAssembly JSPI support.
- Mali/WebGPU performance varies by device, browser, and driver.
- Debian/Linux `armhf` has not been established by this Termux deliverable.

## Get the build

Follow [PHONE-UI.md](arm32/PHONE-UI.md) for the download location, artifact re-run instructions, Termux package requirements, install commands, launch, stop, and performance tuning.
