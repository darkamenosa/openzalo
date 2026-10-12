import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { isMissingOpenClawSdkModule } from "./openclaw-sdk-import.ts";

async function importFromFakeHost(specifier: string): Promise<unknown> {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "openzalo-sdk-import-"));
  try {
    const hostDir = path.join(root, "node_modules", "openclaw");
    await fs.mkdir(hostDir, { recursive: true });
    await fs.writeFile(
      path.join(hostDir, "package.json"),
      JSON.stringify({
        name: "openclaw",
        type: "module",
        exports: { "./plugin-sdk/channel-outbound": "./channel-outbound.js" },
      }),
    );
    await fs.writeFile(
      path.join(hostDir, "channel-outbound.js"),
      'throw new Error("channel-outbound failed to initialize");\n',
    );
    const probe = path.join(root, "probe.mjs");
    await fs.writeFile(probe, "export const load = (specifier) => import(specifier);\n");
    const { load } = (await import(pathToFileURL(probe).href)) as {
      load: (specifier: string) => Promise<unknown>;
    };
    return await load(specifier).then(
      () => assert.fail(`expected ${specifier} to fail`),
      (error: unknown) => error,
    );
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
}

test("SDK subpaths removed from the host exports map are treated as missing", async () => {
  const error = await importFromFakeHost("openclaw/plugin-sdk/outbound-runtime");

  assert.equal((error as { code?: string }).code, "ERR_PACKAGE_PATH_NOT_EXPORTED");
  assert.equal(isMissingOpenClawSdkModule(error), true);
});

test("SDK modules that fail while loading are not treated as missing", async () => {
  const error = await importFromFakeHost("openclaw/plugin-sdk/channel-outbound");

  assert.equal(isMissingOpenClawSdkModule(error), false);
});
