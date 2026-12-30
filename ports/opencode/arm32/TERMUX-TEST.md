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
