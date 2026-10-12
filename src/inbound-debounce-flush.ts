type InboundDebounceFlushFactory<THandle> = (params: {
  dispatch: () => Promise<void>;
}) => THandle;

/**
 * Starts one debounced inbound flush under either host debouncer contract.
 * OpenClaw 2026.8.1+ passes `createFlush` to `onFlush` and reads `{ admission, completion }`
 * from the handle it returns; older hosts call `onFlush(items)` and await the returned promise.
 */
export function startOpenzaloInboundDebounceFlush<THandle>(
  createFlush: InboundDebounceFlushFactory<THandle> | undefined,
  dispatch: () => Promise<void>,
): THandle {
  if (typeof createFlush === "function") {
    return createFlush({ dispatch });
  }
  return dispatch() as THandle;
}
