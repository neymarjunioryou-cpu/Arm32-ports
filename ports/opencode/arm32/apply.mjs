#!/usr/bin/env node
/**
 * Apply the first OpenCode ARM32 source overlay.
 *
 * Usage:
 *   node ports/opencode/arm32/apply.mjs /path/to/opencode
 *
 * This enables a Linux ARMv7 Node bundle-only target. It deliberately does not
 * claim a standalone executable: ARM32 native PTY/FFF helpers are not bundled.
 */
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "");
if (!process.argv[2]) {
  console.error("Usage: node apply.mjs /path/to/opencode");
  process.exit(2);
}

async function edit(relative, transform) {
  const file = path.join(root, relative);
  const before = await fs.readFile(file, "utf8");
  const after = transform(before);
  if (after === before) throw new Error(`No change made to ${relative}; upstream source may have changed.`);
  await fs.writeFile(file, after);
  console.log(`patched ${relative}`);
}

function replaceOnce(source, oldText, newText, label) {
  const first = source.indexOf(oldText);
  if (first < 0 || source.indexOf(oldText, first + oldText.length) >= 0) {
    throw new Error(`Expected exactly one match for ${label}`);
  }
  return source.slice(0, first) + newText + source.slice(first + oldText.length);
}

await edit("packages/cli/src/node/target.ts", (source) => {
  const start = source.indexOf("const platforms = ");
  const end = source.indexOf("\n\nexport const photonWasmAsset", start);
  if (start < 0 || end < 0) throw new Error("Could not locate nodeTarget() block");
  const block = `const platforms = ["darwin", "linux", "win32"] as const

export type NodeTarget = ReturnType<typeof nodeTarget>

export function nodeTarget(platform: string, arch: string) {
  const arm32 = platform === "linux" && arch === "arm"
  if (
    !platforms.includes(platform as (typeof platforms)[number]) ||
    (arch !== "arm64" && arch !== "x64" && !arm32)
  ) {
    throw new Error(`Unsupported Node executable target: ${platform}-${arch}`)
  }

  const targetPlatform = platform as (typeof platforms)[number]
  const targetArch = arch as "arm" | "arm64" | "x64"
  const nodePtyPackage = arm32 ? undefined : `@lydell/node-pty-${targetPlatform}-${targetArch}`
  const parcelWatcherPackage = arm32
    ? "@parcel/watcher-linux-arm-glibc"
    : `@parcel/watcher-${targetPlatform}-${targetArch}${targetPlatform === "linux" ? "-glibc" : ""}`
  const fffPackage = arm32
    ? undefined
    : `@ff-labs/fff-bin-${targetPlatform}-${targetArch}${targetPlatform === "linux" ? "-gnu" : ""}`
  const fffFfiPackage = arm32
    ? undefined
    : `@yuuang/ffi-rs-${targetPlatform}-${targetArch}${targetPlatform === "linux" ? "-gnu" : targetPlatform === "win32" ? "-msvc" : ""}`
  const opencodePtyAsset = targetPlatform === "win32" ? "opencode-pty/opencode-pty.exe" : "opencode-pty/opencode-pty"
  const ripgrepAsset = targetPlatform === "win32" ? "ripgrep/rg.exe" : "ripgrep/rg"

  return {
    platform: targetPlatform,
    arch: targetArch,
    nodePtyPackage,
    nodePtyEntryAsset: nodePtyPackage ? `${nodePtyPackage}/lib/index.js` : undefined,
    parcelWatcherPackage,
    parcelWatcherAsset: `${parcelWatcherPackage}/watcher.node`,
    fffPackage,
    fffAsset: fffPackage
      ? `${fffPackage}/${targetPlatform === "darwin" ? "libfff_c.dylib" : targetPlatform === "win32" ? "fff_c.dll" : "libfff_c.so"}`
      : undefined,
    fffFfiPackage,
    fffFfiAsset: fffFfiPackage
      ? `${fffFfiPackage}/ffi-rs.${targetPlatform}-${targetArch}${targetPlatform === "linux" ? "-gnu" : targetPlatform === "win32" ? "-msvc" : ""}.node`
      : undefined,
    opencodePtyAsset,
    ripgrepAsset,
  }
}`;
  return source.slice(0, start) + block + source.slice(end);
});

await edit("packages/cli/script/node-assets.ts", (source) => {
  source = replaceOnce(
    source,
    `  const ptyEntry = fileURLToPath(import.meta.resolve(target.nodePtyPackage))
  const ptyRoot = path.resolve(path.dirname(ptyEntry), "..")`,
    `  const ptyEntry = target.nodePtyPackage ? fileURLToPath(import.meta.resolve(target.nodePtyPackage)) : undefined
  const ptyRoot = ptyEntry ? path.resolve(path.dirname(ptyEntry), "..") : undefined`,
    "optional PTY package resolution",
  );
  source = replaceOnce(
    source,
    `    { key: target.parcelWatcherAsset, source: fileURLToPath(import.meta.resolve(target.parcelWatcherPackage)) },
    { key: target.fffAsset, source: fileURLToPath(import.meta.resolve(target.fffPackage)) },
    { key: target.fffFfiAsset, source: fileURLToPath(import.meta.resolve(target.fffFfiPackage)) },`,
    `    ...(target.parcelWatcherPackage
      ? [{ key: target.parcelWatcherAsset, source: fileURLToPath(import.meta.resolve(target.parcelWatcherPackage)) }]
      : []),
    ...(target.fffPackage && target.fffAsset
      ? [{ key: target.fffAsset, source: fileURLToPath(import.meta.resolve(target.fffPackage)) }]
      : []),
    ...(target.fffFfiPackage && target.fffFfiAsset
      ? [{ key: target.fffFfiAsset, source: fileURLToPath(import.meta.resolve(target.fffFfiPackage)) }]
      : []),`,
    "optional native asset collection",
  );
  source = replaceOnce(
    source,
    `    ...(await collectFiles(ptyRoot))
      .filter((relative) => !relative.endsWith(".map") && !relative.endsWith(".pdb"))
      .map((relative) => ({
        key: `${target.nodePtyPackage}/${relative}`,
        source: path.join(ptyRoot, relative),
      })),`,
    `    ...(ptyRoot && target.nodePtyPackage
      ? (await collectFiles(ptyRoot))
          .filter((relative) => !relative.endsWith(".map") && !relative.endsWith(".pdb"))
          .map((relative) => ({
            key: `${target.nodePtyPackage}/${relative}`,
            source: path.join(ptyRoot, relative),
          }))
      : []),`,
    "optional PTY asset collection",
  );
  return source;
});

await edit("packages/cli/script/build-node.ts", (source) => {
  source = replaceOnce(
    source,
    `  nodeTarget("linux", "arm64"),
  nodeTarget("linux", "x64"),`,
    `  nodeTarget("linux", "arm64"),
  nodeTarget("linux", "arm"),
  nodeTarget("linux", "x64"),`,
    "Linux ARM32 build target",
  );
  source = replaceOnce(
    source,
    `const builder =
  !bundleOnly || targets.some((target) => target.platform === process.platform && target.arch === process.arch)
    ? await resolveHostNode()
    : undefined`,
    `const builder = bundleOnly
  ? undefined
  : !bundleOnly || targets.some((target) => target.platform === process.platform && target.arch === process.arch)
    ? await resolveHostNode()
    : undefined`,
    "bundle-only host runtime resolution",
  );
  return source;
});

await edit("packages/cli/vite.node.config.ts", (source) => {
  source = replaceOnce(
    source,
    `process.env.OPENCODE_NODE_PTY_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.nodePtyEntryAsset)}"})
process.env.OPENCODE_PARCEL_WATCHER_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.parcelWatcherAsset)}"})
process.env.OPENCODE_PHOTON_WASM_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(photonWasmAsset)}"})
process.env.FFF_BINARY_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.fffAsset)}"})
process.env.OPENCODE_FFF_FFI_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.fffFfiAsset)}"})
process.env.OPENCODE_RIPGREP_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.ripgrepAsset)}"})`,
    `if (${"${JSON.stringify(input.target.nodePtyEntryAsset)}"}) process.env.OPENCODE_NODE_PTY_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.nodePtyEntryAsset)}"})
process.env.OPENCODE_PARCEL_WATCHER_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.parcelWatcherAsset)}"})
process.env.OPENCODE_PHOTON_WASM_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(photonWasmAsset)}"})
if (${"${JSON.stringify(input.target.fffAsset)}"}) process.env.FFF_BINARY_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.fffAsset)}"})
if (${"${JSON.stringify(input.target.fffFfiAsset)}"}) process.env.OPENCODE_FFF_FFI_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.fffFfiAsset)}"})
if (${"${JSON.stringify(input.target.arch !== "arm")}"}) process.env.OPENCODE_RIPGREP_PATH = __ocPath.join(__ocAssetRoot, ${"${JSON.stringify(input.target.ripgrepAsset)}"})`,
    "optional ARM32 asset paths",
  );
  return source;
});

await edit("packages/core/src/pty/pty.node.ts", (source) => {
  return replaceOnce(
    source,
    `const pty = createRequire(import.meta.url)(process.env.OPENCODE_NODE_PTY_PATH ?? "@lydell/node-pty") as {
  spawn: typeof spawn
}`,
    `const pty = (() => {
  try {
    return createRequire(import.meta.url)(process.env.OPENCODE_NODE_PTY_PATH ?? "@lydell/node-pty") as {
      spawn: typeof spawn
    }
  } catch {
    return {
      spawn() {
        throw new Error("PTY support is unavailable in this ARM32 build; use OpenCode's server/API mode.")
      },
    } as unknown as { spawn: typeof spawn }
  }
})()`,
    "graceful missing ARM32 PTY adapter",
  );
});

await edit("packages/cli/package.json", (source) => {
  const pkg = JSON.parse(source);
  pkg.devDependencies ??= {};
  pkg.devDependencies["@parcel/watcher-linux-arm-glibc"] = "2.5.1";
  return JSON.stringify(pkg, null, 2) + "\\n";
});

console.log("ARM32 overlay applied. This is a Node bundle-only port; PTY/FFF and ripgrep are not embedded.");
