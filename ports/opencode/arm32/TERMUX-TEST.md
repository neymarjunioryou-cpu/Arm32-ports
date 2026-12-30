# Native Termux ARM32 preflight

This is a read-only first test for the Samsung Galaxy A13's native Termux environment. It does not install packages, modify the phone, or download the OpenCode source tree.

Run directly in **Termux**, not inside Debian/proot:

```sh
mkdir -p "$HOME/.cache/opencode-arm32"
curl -fL --retry 2 "https://raw.githubusercontent.com/neymarjunioryou-cpu/Arm32-ports/opencode/arm32-node-port/ports/opencode/arm32/termux-preflight.mjs" -o "$HOME/.cache/opencode-arm32/termux-preflight.mjs"
node "$HOME/.cache/opencode-arm32/termux-preflight.mjs"
```

Send the complete JSON output back. It reports Node's actual platform/architecture, Node ABI, Android/Termux detection, built-in Node features, available helper commands, storage, and whether likely native packages can be resolved.

## Interpretation

- `PASS` only confirms that the running Node process identifies as the intended Termux ARM32 runtime. It does **not** mean OpenCode runs.
- `PARTIAL` means the phone is ARM32 Termux but its Node major version is below the current upstream build target.
- `STOP` means the Node process is not reporting `arm`; do not attempt the ARM32 build with that runtime.

No Debian shared libraries are used. This test is specifically for native Termux/Bionic.
## Experimental bundle build

The branch now contains a guarded Android/Bionic ARM32 source overlay and a GitHub Actions workflow. The workflow builds an experimental JS bundle on a Linux CI runner, then packages it for execution using the Node 24 runtime already installed in Termux.

Do not run the old `apply.mjs` file; it is intentionally disabled. The new overlay is `termux-overlay.mjs` and is applied only to a disposable upstream checkout by CI.

The workflow artifact is named `opencode-termux-arm32`. If CI succeeds, download and extract that artifact, then run the packaged `opencode.mjs` directly with Termux Node. Start with `node ./opencode.mjs --help`. A successful help command is only the first CLI smoke test; it does not establish PTY, TUI, or full coding-session support.
