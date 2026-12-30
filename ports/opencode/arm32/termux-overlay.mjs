#!/usr/bin/env node
/**
 * Applies the first, deliberately limited Android/Bionic target adaptation to
 * a clean OpenCode checkout. Every edit is guarded; source drift aborts.
 *
 * This is not a complete port. It creates an Android bundle target and disables
 * unavailable optional native integrations for the first headless smoke test.
 */
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(process.argv[2] || ".")
const read = (p) => fs.readFileSync(path.join(root, p), "utf8")
const write = (p, s) => fs.writeFileSync(path.join(root, p), s)
const replaceOnce = (source, before, after, label) => {
  const count = source.split(before).length - 1
  if (count !== 1) throw new Error(label + ": expected exactly one match, got " + count)
  return source.replace(before, after)
}

const targetPath = "packages/cli/src/node/target.ts"
let target = read(targetPath)
target = replaceOnce(target,
  'const platforms = ["darwin", "linux", "win32"] as const',
  'const platforms = ["android", "darwin", "linux", "win32"] as const',
  "add Android target platform")
target = replaceOnce(target,
  'if (!platforms.includes(platform as (typeof platforms)[number]) || (arch !== "arm64" && arch !== "x64")) {',
  'if (!platforms.includes(platform as (typeof platforms)[number]) || (arch !== "arm64" && arch !== "x64" && !(platform === "android" && arch === "arm"))) {',
  "allow Android ARM32")
target = replaceOnce(target,
  'export type NodeTarget = ReturnType<typeof nodeTarget>',
  'export type NodeTarget = { platform: "android" | "darwin" | "linux" | "win32"; arch: "arm" | "arm64" | "x64"; nodePtyPackage?: string; nodePtyEntryAsset?: string; parcelWatcherPackage?: string; parcelWatcherAsset?: string; fffPackage?: string; fffAsset?: string; fffFfiPackage?: string; fffFfiAsset?: string; opencodePtyAsset?: string; ripgrepAsset?: string }',
  "define cross-target metadata shape")
target = replaceOnce(target,
  'export function nodeTarget(platform: string, arch: string) {',
  'export function nodeTarget(platform: string, arch: string): NodeTarget {',
  "annotate target metadata")
target = replaceOnce(target,
  '  const targetArch = arch as "arm64" | "x64"',
  '  const targetArch = arch as "arm64" | "x64" | "arm"\n  if (targetPlatform === "android") {\n    return { platform: targetPlatform, arch: targetArch, nodePtyPackage: undefined, nodePtyEntryAsset: undefined, parcelWatcherPackage: undefined, parcelWatcherAsset: undefined, fffPackage: undefined, fffAsset: undefined, fffFfiPackage: undefined, fffFfiAsset: undefined, opencodePtyAsset: undefined, ripgrepAsset: undefined }\n  }',
  "disable unsupported Android native packages")
target = replaceOnce(target,
  'export const nodeExecArgv = ["--experimental-ffi", "--use-system-ca", "--disable-warning=ExperimentalWarning"] as const',
  'export const nodeExecArgv = ["--experimental-ffi", "--use-system-ca", "--disable-warning=ExperimentalWarning"] as const\nexport const nodeExecArgvFor = (target: NodeTarget) => target.platform === "android" ? ["--use-system-ca"] as const : nodeExecArgv',
  "add target-specific Node flags")
write(targetPath, target)

const buildPath = "packages/cli/script/build-node.ts"
let build = read(buildPath)
build = replaceOnce(build,
  'const allTargets = [\n  nodeTarget("linux", "arm64"),',
  'const allTargets = [\n  nodeTarget("android", "arm"),\n  nodeTarget("linux", "arm64"),',
  "register Android ARM32 build target")
build = replaceOnce(build,
  'import { nodeExecArgv, nodeTarget, type NodeTarget } from "../src/node/target"',
  'import { nodeExecArgvFor, nodeTarget, type NodeTarget } from "../src/node/target"',
  "import target-specific runtime flags")
build = replaceOnce(build,
  'run(builder, [...nodeExecArgv, "dist-node/opencode.mjs", "--version"])\n    run(builder, [...nodeExecArgv, "dist-node/opencode.mjs", "--help"])',
  'run(builder, [...nodeExecArgvFor(target), "dist-node/opencode.mjs", "--version"])\n    run(builder, [...nodeExecArgvFor(target), "dist-node/opencode.mjs", "--help"])',
  "use target-specific smoke flags")
build = replaceOnce(build,
  '    execArgv: nodeExecArgv,',
  '    execArgv: nodeExecArgvFor(target),',
  "use target-specific SEA flags")
write(buildPath, build)

const assetsPath = "packages/cli/script/node-assets.ts"
let assets = read(assetsPath)
assets = replaceOnce(assets,
  '  const opencodePty = await resolveOpencodePty({',
  '  const opencodePty = target.platform === "android" ? undefined : await resolveOpencodePty({',
  "skip Android persistent PTY helper")
assets = replaceOnce(assets,
  '  const ptyEntry = fileURLToPath(import.meta.resolve(target.nodePtyPackage))\n  const ptyRoot = path.resolve(path.dirname(ptyEntry), "..")',
  '  const ptyEntry = target.nodePtyPackage ? fileURLToPath(import.meta.resolve(target.nodePtyPackage)) : undefined\n  const ptyRoot = ptyEntry ? path.resolve(path.dirname(ptyEntry), "..") : undefined',
  "make node-pty assets optional")
assets = replaceOnce(assets,
  '    ...getNodeAssets({',
  '    ...(target.platform === "android" ? [] : getNodeAssets({',
  "skip OpenTUI native assets on Android")
assets = replaceOnce(assets,
  '    }),\n    { key: target.parcelWatcherAsset, source: fileURLToPath(import.meta.resolve(target.parcelWatcherPackage)) },\n    { key: target.fffAsset, source: fileURLToPath(import.meta.resolve(target.fffPackage)) },\n    { key: target.fffFfiAsset, source: fileURLToPath(import.meta.resolve(target.fffFfiPackage)) },',
  '    })),\n    ...(target.parcelWatcherPackage && target.parcelWatcherAsset ? [{ key: target.parcelWatcherAsset, source: fileURLToPath(import.meta.resolve(target.parcelWatcherPackage)) }] : []),\n    ...(target.fffPackage && target.fffAsset ? [{ key: target.fffAsset, source: fileURLToPath(import.meta.resolve(target.fffPackage)) }] : []),\n    ...(target.fffFfiPackage && target.fffFfiAsset ? [{ key: target.fffFfiAsset, source: fileURLToPath(import.meta.resolve(target.fffFfiPackage)) }] : []),',
  "make watcher and FFF assets optional")
assets = replaceOnce(assets,
  '    ...(await collectFiles(ptyRoot))',
  '    ...(ptyRoot ? await collectFiles(ptyRoot) : [])',
  "skip absent PTY package files")
write(assetsPath, assets)

const ptyPath = "packages/core/src/pty/pty.node.ts"
let pty = read(ptyPath)
pty = replaceOnce(pty,
  'const pty = createRequire(import.meta.url)(process.env.OPENCODE_NODE_PTY_PATH ?? "@lydell/node-pty") as {\n  spawn: typeof spawn\n}',
  'let pty: { spawn: typeof spawn } | undefined\ntry {\n  pty = createRequire(import.meta.url)(process.env.OPENCODE_NODE_PTY_PATH ?? "@lydell/node-pty") as { spawn: typeof spawn }\n} catch {}',
  "make node-pty optional at module load")
pty = replaceOnce(pty,
  'function spawnPty(file: string, args: string[], opts: Opts): Proc {\n  const proc = pty.spawn',
  'function spawnPty(file: string, args: string[], opts: Opts): Proc {\n  if (!pty) throw new Error("PTY is unavailable in this ARM32 Android build; use the headless server mode.")\n  const proc = pty.spawn',
  "report unavailable PTY clearly")
write(ptyPath, pty)

const vitePath = "packages/cli/vite.node.config.ts"
let vite = read(vitePath)
vite = replaceOnce(vite,
  'import { nodeExecArgv, nodeTarget, type NodeTarget, photonWasmAsset } from "./src/node/target"',
  'import { nodeExecArgvFor, nodeTarget, type NodeTarget, photonWasmAsset } from "./src/node/target"',
  "import target-specific flags in Vite config")
vite = replaceOnce(vite,
  'return `#!/usr/bin/env -S node ${nodeExecArgv.join(" ")}',
  'return `#!/usr/bin/env -S node ${nodeExecArgvFor(input.target).join(" ")}',
  "use target-specific Node flags in bundle prelude")
vite = replaceOnce(vite,
  'process.env.OPENCODE_NODE_PTY_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.nodePtyEntryAsset)})\nprocess.env.OPENCODE_PARCEL_WATCHER_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.parcelWatcherAsset)})\nprocess.env.OPENCODE_PHOTON_WASM_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(photonWasmAsset)})\nprocess.env.FFF_BINARY_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.fffAsset)})\nprocess.env.OPENCODE_FFF_FFI_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.fffFfiAsset)})\nprocess.env.OPENCODE_RIPGREP_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.ripgrepAsset)})',
  'if (${JSON.stringify(input.target.nodePtyEntryAsset)}) process.env.OPENCODE_NODE_PTY_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.nodePtyEntryAsset)})\nif (${JSON.stringify(input.target.parcelWatcherAsset)}) process.env.OPENCODE_PARCEL_WATCHER_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.parcelWatcherAsset)})\nprocess.env.OPENCODE_PHOTON_WASM_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(photonWasmAsset)})\nif (${JSON.stringify(input.target.fffAsset)}) process.env.FFF_BINARY_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.fffAsset)})\nif (${JSON.stringify(input.target.fffFfiAsset)}) process.env.OPENCODE_FFF_FFI_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.fffFfiAsset)})\nif (${JSON.stringify(input.target.ripgrepAsset)}) process.env.OPENCODE_RIPGREP_PATH = __ocPath.join(__ocAssetRoot, ${JSON.stringify(input.target.ripgrepAsset)})',
  "avoid paths for absent Android native assets")
vite = replaceOnce(vite,
  '      target: "node26",',
  '      target: input.target.platform === "android" ? "node24" : "node26",',
  "compile Android bundle for Node 24")
write(vitePath, vite)

console.log("Applied guarded Android ARM32 bundle adaptations.")
console.log("This does not yet prove build or runtime success; inspect diff and run the Android bundle CI test.")
