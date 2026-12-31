# OpenCode Termux ARM32 — Phone UI

**Status: completed build for native Termux Android ARM32.** This is an experimental, independently packaged OpenCode build, not an official upstream OpenCode release.

The package embeds the upstream OpenCode Rune Web client in the OpenCode server. It is the real upstream browser interface, not a mock chat page. The browser connects to the local OpenCode server and its APIs.

## 1. Download the package

1. Open the [successful GitHub Actions build](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958).
2. Scroll down to **Artifacts**.
3. Download **OpenCode-Termux-ARM32-Phone-UI**. The downloaded file is named `OpenCode-Termux-ARM32-Phone-UI.zip`.
4. Move or save the ZIP in your Android **Downloads** folder.

The original artifact was uploaded on December 31, 2026 with a 14-day retention period, so it is expected to expire on January 14, 2027. If it is no longer available, open the [phone UI workflow](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/workflows/opencode-termux-arm32.yml), choose branch `opencode/arm32-node-port`, press **Run workflow**, and download the artifact from the next successful run.

## 2. Requirements

### Phone and Android environment

- A 32-bit ARM Android userspace: ABI `armeabi-v7a`.
- Termux running **natively on Android**. Do not install this package inside Debian, Ubuntu, Kali, Andronix, or another proot container.
- Node.js 24 or newer. Termux `nodejs-lts` is recommended.
- Termux packages: `curl` and `unzip`. The launcher also uses standard Termux shell utilities.
- At least 150 MB of free storage for the downloaded ZIP, extracted package, and installed copy; more free space is preferable.
- 4 GB RAM is a practical recommendation for using the browser interface alongside Termux. It is not a formally measured minimum.
- A current mobile browser with WebAssembly JSPI (JavaScript Promise Integration) support. Use an up-to-date Chrome, Edge, or Firefox build. If the page does not load or reports a WebAssembly compatibility error, try a newer supported browser.

The build targets Android's Bionic environment. Debian/Linux `armhf` binaries and native libraries are not interchangeable with Termux Android ARM32 binaries.

## 3. Install in Termux

First install the required Termux packages:

```sh
pkg update
pkg install nodejs-lts curl unzip -y
termux-setup-storage
```

Download the ZIP to Android Downloads, then run these commands:

```sh
mkdir -p ~/opencode-phone
unzip -o ~/storage/downloads/OpenCode-Termux-ARM32-Phone-UI.zip -d ~/opencode-phone
sh ~/opencode-phone/install.sh
```

The installer places the bundle in:

```text
~/.local/opt/opencode-termux-arm32/
```

and installs the `opencode` launcher in Termux's `$PREFIX/bin`.

## 4. Start OpenCode

Run:

```sh
opencode
```

The launcher starts the server on the Android loopback interface (`127.0.0.1`), creates a short-lived, single-use browser pairing link, and opens it using Android's URL handler. Keep Termux open while using the interface.

The pairing link expires after five minutes. If it expires, run `opencode` again to generate a new link.

The server username is `opencode`. When the launcher generates a password, it stores it with owner-only permissions at:

```text
~/.local/state/opencode-termux-arm32/server.password
```

Do not publish the password or pairing link. Do not paste credentials into bug reports or screenshots.

### CLI commands

The CLI is still available through the same launcher:

```sh
opencode --help
opencode models
opencode run "Explain what this project does"
```

### Stop the local server

```sh
STATE="${XDG_STATE_HOME:-$HOME/.local/state}/opencode-termux-arm32"
if [ -s "$STATE/server.pid" ]; then
  kill "$(cat "$STATE/server.pid")"
  echo "OpenCode server stopped."
else
  echo "No saved OpenCode server PID was found."
fi
```

## 5. Reduce browser UI lag

Rendering speed depends on the phone's GPU, browser, memory pressure, and the size of the current session. These settings can improve responsiveness, but they do not guarantee a fixed frame rate.

1. In OpenCode, open **Settings → Appearance → Renderer**.
2. Test **GPU** first. It may improve rendering when the browser and Android GPU driver support the required WebGPU path.
3. If GPU mode flickers, freezes, crashes, or performs worse, switch back to **Auto**. Auto is the fallback path and may be more stable on some mobile GPUs.
4. Reload the browser tab after changing the renderer.
5. Close other heavy Android apps and extra browser tabs. Keep one OpenCode tab open.
6. Use a current Chrome or Firefox browser without extra extensions or injected scripts.
7. Keep sessions focused. Very long conversations and large workspaces can increase the amount of content the browser must render.
8. Use a cloud model provider for inference. This package does not make the phone a fast local model host; model response speed also depends on the provider and network connection.

On Mali-based phones, GPU acceleration is device/browser-driver dependent. Compare GPU and Auto on the actual device and keep whichever is smoother. If the interface remains slow in both modes, that is a remaining mobile-rendering limitation rather than a model-provider setting.

## 6. Troubleshooting

### Browser does not open automatically

Run `opencode` again. The launcher attempts to open the one-time pairing link. If the link has expired, this creates a fresh one. Keep the URL private.

### Server does not start

Check the local server log:

```sh
tail -n 60 "$HOME/.local/state/opencode-termux-arm32/server.log"
```

### Web page is blank or reports a WebAssembly error

Update the browser. The Rune Web interface requires WebAssembly JSPI support; an older browser may not be compatible.

### `opencode: command not found`

Close and reopen the Termux session, then try `opencode` again. Confirm the installer completed without an error.

## 7. What is and is not included

Included:
- Android ARM32/Bionic Node.js bundle.
- Upstream Rune Web browser interface and embedded web assets.
- Local authenticated OpenCode server and pairing.
- Session/chat interface and provider/model settings.
- Termux launcher and installer.
- CLI commands passed through to the bundled OpenCode program.

Not included:
- Native OpenTUI terminal renderer for Android ARM32.
- Native PTY-backed interactive terminal panel.
- Native ARM32 FFI, watcher, and other optional native integrations omitted by the compatibility build.
- A separate Debian/Linux `armhf` package.

## 8. Build verification

GitHub Actions run [52982215958](https://github.com/neymarjunioryou-cpu/Arm32-ports/actions/runs/52982215958) completed successfully. Its CI checks covered the bundled CLI version/help, model listing, authenticated local server, embedded browser assets, pairing endpoint, and provider API.

The uploaded artifact was approximately 30 MB. SHA-256:

```text
9ac0a1df70ce3a03f2b3304eb4c0a78ba9b31bafaf0f09c06d0bced7d6e1c38b
```

CI ran on a GitHub-hosted Linux x64 runner. Those checks verify packaging and server/API behavior; they are not a native Android ARM32 benchmark or a guarantee of smooth browser rendering. The browser UI has been opened on an Android ARM32 phone, but performance tuning on lower-end devices remains an area for improvement.
