# OpenCode ARM32 target matrix

OpenCode is being ported as two distinct ARM32 targets.

## Debian / Linux armhf

- ABI: 32-bit ARM EABI hard-float
- C library: glibc
- Runtime candidate: 32-bit ARM Node.js
- Native addons must be built for Linux ARM hard-float and the selected Node ABI.
- This target may use Debian packages and standard Linux helper binaries.

## Native Termux / Android armeabi-v7a

- ABI: Android 32-bit ARM userspace
- C library: Android Bionic
- Runtime candidate: Termux's native Node.js
- Must run directly in Termux, not inside Debian/proot.
- Native addons must be Android/Bionic-compatible and match the Termux Node ABI.
- Do not copy Debian/glibc shared objects or executables into this target.
- Avoid assumptions about system paths, shell utilities, process spawning, and shared-storage permissions.

## Shared implementation

Portable TypeScript and JavaScript changes can be shared when they do not assume a particular libc or operating system. Native PTY, filesystem watcher, SQLite, FFI, image, and helper-binary implementations must be independently validated per target. Where a native feature cannot be supported safely, the CLI should report a clear feature limitation rather than fail during startup.

## Test gates

A target is not marked supported until its own build and runtime tests pass on the corresponding ABI. A successful Debian build does not validate Termux; a successful Termux build does not validate Debian.
