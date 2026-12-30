# Native Termux ARM32 preflight results

Date: 2026-12-30

The maintainer ran the repository's read-only preflight directly in Termux on the target Android device.

| Check | Observed result |
|---|---|
| Node.js | 24.24.0 |
| Node platform / architecture | `android` / `arm` |
| Android ABI | `armeabi-v7a` |
| Zygote | `zygote32` |
| Node module ABI / N-API | `137` / `10` |
| `node:sqlite` | Available |
| `node:sea` | Available |
| `node:ffi` | Unavailable |
| Bun | Not installed |
| Git, ripgrep, make, clang, Python | Available |
| Available storage at preflight path | About 10.06 GB |

## Interpretation

This confirms a working 32-bit ARM Node.js runtime in native Termux. It does not confirm that OpenCode builds or runs.

The current upstream Node release builder has three immediate mismatches with this environment:

- It does not define an Android target; its platform list is Darwin, Linux, and Windows.
- Its build script is launched with Bun, which is not installed in this Termux environment.
- It pins Node.js 26.4.0, while the tested Termux runtime is Node.js 24.24.0.

The absence of native packages from the preflight's module resolution check is not evidence that those packages are impossible to compile. It means only that they were not installed at the preflight script's resolution location.

## Next engineering step

Implement a separate Android/Bionic development path that uses the existing Termux Node runtime, bypasses the Bun-only release builder, and isolates optional native integrations (PTY, filesystem watcher, FFF, and FFI). Validate the CLI in stages, beginning with a minimal `--help`/version run, before attempting full terminal-interactive functionality.

Do not reuse Debian ARMHF binaries or shared libraries in Termux.
