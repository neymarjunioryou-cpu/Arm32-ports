# OpenCode Termux ARM32 — Phone UI

This package embeds the upstream OpenCode Rune Web client in the OpenCode server. It is not a separately reimplemented chat frontend: the browser client talks to the same OpenCode server and APIs as the CLI.

## Build contents

- OpenCode Node bundle for the experimental Android ARM32/Bionic target.
- Upstream Rune Web assets embedded in `assets/app-archive.bin`.
- Termux launcher: running `opencode` (or `opencode phone`) starts a localhost-only server, creates a short-lived pairing link, and opens it in the Android browser.
- The CLI remains available by passing arguments, for example `opencode --help`, `opencode models`, and `opencode run ...`.

The server binds to `127.0.0.1`, not the local network. The launcher stores its generated server password in `~/.local/state/opencode-termux-arm32/server.password` with owner-only permissions.

## Install in native Termux

Download the artifact ZIP to Android Downloads, then run:

```sh
mkdir -p ~/opencode-termux-arm32-phone-ui
unzip -o ~/storage/downloads/OpenCode-Termux-ARM32-Phone-UI.zip -d ~/opencode-termux-arm32-phone-ui
sh ~/opencode-termux-arm32-phone-ui/install.sh
opencode
```

## Browser requirements and ARM32 limitations

The Rune Web client requires a modern browser with WebAssembly JSPI (Chrome/Edge 137+, Firefox 153+, or Safari 27+ according to the upstream release notes). WebGPU is optional. The browser build must be tested on the actual phone.

The Android ARM32 backend still omits native PTY, OpenTUI, and optional native watcher/FFF assets. The browser UI provides chat, sessions, provider/model controls, and server-backed commands, but an interactive terminal/PTY panel and the native terminal TUI are not part of this build. Native Android ARM32 execution remains a device-test requirement; GitHub Actions smoke tests validate packaging and server/browser asset delivery on Linux.
