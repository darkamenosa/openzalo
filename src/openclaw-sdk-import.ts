const MISSING_MODULE_CODES = new Set(["ERR_MODULE_NOT_FOUND", "ERR_PACKAGE_PATH_NOT_EXPORTED"]);

/**
 * True when an `openclaw/plugin-sdk/*` import failed because the host does not ship that
 * subpath (or the host package is absent, as in standalone tests). Installed plugins resolve
 * `openclaw` to the host package, so a subpath removed from its exports map surfaces as
 * `ERR_PACKAGE_PATH_NOT_EXPORTED` rather than `ERR_MODULE_NOT_FOUND`.
 */
export function isMissingOpenClawSdkModule(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && MISSING_MODULE_CODES.has(code) && /openclaw/i.test(error.message);
}
