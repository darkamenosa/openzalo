import assert from "node:assert/strict";
import test from "node:test";
import { startOpenzaloInboundDebounceFlush } from "./inbound-debounce-flush.ts";

test("debounced flush returns the host flush handle when OpenClaw passes createFlush", async () => {
  const hostHandle = { admission: Promise.resolve(), completion: Promise.resolve() };
  let hostDispatch: (() => Promise<void>) | undefined;
  let flushed = 0;

  const handle = startOpenzaloInboundDebounceFlush(
    ({ dispatch }) => {
      hostDispatch = dispatch;
      return hostHandle;
    },
    async () => {
      flushed += 1;
    },
  );

  assert.equal(handle, hostHandle);
  assert.equal(flushed, 0);
  await hostDispatch?.();
  assert.equal(flushed, 1);
});

test("debounced flush returns the flush promise on hosts without createFlush", async () => {
  let flushed = 0;

  const result = startOpenzaloInboundDebounceFlush(undefined, async () => {
    flushed += 1;
  });

  assert.ok(result instanceof Promise);
  await result;
  assert.equal(flushed, 1);
});
