#!/usr/bin/env node
/**
 * Read-only Termux ARM32 preflight for the OpenCode port.
 * Does not install packages, modify files, or download OpenCode.
 */
import os from "node:os"
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const checks = {}
const run = (command, args = []) => {
  const r = spawnSync(command, args, { encoding: "utf8", timeout: 3000 })
  return r.error ? { error: r.error.message } : { status: r.status, stdout: (r.stdout || "").trim(), stderr: (r.stderr || "").trim() }
}
const canImport = async (name) => {
  try { await import(name); return { available: true } }
  catch (error) { return { available: false, error: String(error?.message || error).split("\n")[0] } }
}

checks.runtime = {
  node: process.version,
  platform: process.platform,
  arch: process.arch,
  nodeAbi: process.versions.modules ?? null,
  napi: process.versions.napi ?? null,
  v8: process.versions.v8 ?? null,
  execPath: process.execPath,
  prefix: process.env.PREFIX ?? null,
  termuxVersion: process.env.TERMUX_VERSION ?? null,
  osRelease: os.release(),
  osArch: os.arch(),
  isTermux: Boolean(process.env.PREFIX?.includes("com.termux") || process.env.TERMUX_VERSION),
}
try {
  const report = process.report?.getReport?.()
  checks.runtime.glibcVersionRuntime = report?.header?.glibcVersionRuntime ?? null
} catch {}

checks.android = {
  productAbi: run("getprop", ["ro.product.cpu.abi"]).stdout || null,
  zygote: run("getprop", ["ro.zygote"]).stdout || null,
}
checks.features = {}
for (const feature of ["node:sqlite", "node:sea", "node:ffi"]) {
  checks.features[feature] = await canImport(feature)
}
checks.commands = {}
for (const command of ["git", "rg", "bun", "make", "clang", "python"]) {
  checks.commands[command] = run("sh", ["-c", "command -v " + command]).stdout || null
}
checks.storage = {}
try {
  const s = fs.statfsSync(process.env.PREFIX || os.tmpdir())
  checks.storage.availableBytes = s.bavail * s.bsize
  checks.storage.totalBytes = s.blocks * s.bsize
} catch (error) {
  checks.storage.error = String(error?.message || error)
}
checks.nativeModules = {}
for (const name of ["@lydell/node-pty", "@parcel/watcher", "@opentui/core", "@opencode/pty", "better-sqlite3"]) {
  try { checks.nativeModules[name] = { resolvable: Boolean(require.resolve(name)) } }
  catch { checks.nativeModules[name] = { resolvable: false } }
}
checks.shell = run("sh", ["-c", "printf termux-shell-ok"])

const isArm32 = process.arch === "arm"
const isAndroid = checks.runtime.isTermux || Boolean(checks.android.productAbi?.includes("armeabi-v7a"))
const hasNode26 = Number(process.versions.node.split(".")[0]) >= 26
checks.assessment = {
  arm32Node: isArm32,
  androidTermuxDetected: isAndroid,
  node26OrNewer: hasNode26,
  result: !isArm32 ? "STOP: this Node process is not reporting ARM32 (arm)." :
    !isAndroid ? "CHECK: ARM32 detected, but Termux/Android was not positively identified." :
    !hasNode26 ? "PARTIAL: Termux ARM32 detected; Node is older than OpenCode's current Node 26 build target." :
    "PASS: runtime identity matches the intended Termux ARM32 target; native dependencies and OpenCode still need separate tests."
}
console.log(JSON.stringify(checks, null, 2))
