# Arm32-ports
Making incompatible open-source projects work on ARM32.


## First port target: OpenCode

[OpenCode](https://github.com/anomalyco/opencode) is the first project being assessed for an ARM32 port. Work is tracked under [`ports/opencode/`](ports/opencode/).

The first target is the CLI and headless server on Linux `armhf`. Android/Termux support will be evaluated separately because its 32-bit userspace uses Android's Bionic environment rather than Debian's glibc.

A project is not marked as ported until an ARM32 build runs and passes documented smoke tests on real hardware.
