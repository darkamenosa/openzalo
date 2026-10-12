# Changelog

## 2026.10.12

### Fixed

- Fixed OpenClaw 2026.8.1+ (OpenClaw 2.0) gateways exiting on the first inbound OpenZalo message: debounced flushes now return the host's `createFlush` handle instead of a bare promise, while older hosts keep awaiting the promise.
- Fixed OpenZalo replies failing to send on OpenClaw 2026.8.1+: payload planning now loads `openclaw/plugin-sdk/channel-outbound` (falling back to `outbound-runtime` on older hosts), and SDK subpaths a host no longer exports are treated as missing instead of aborting delivery.
- Replaced type imports from the removed `openclaw/plugin-sdk` root with the `core`, `channel-contract`, and `runtime-env` subpaths.

### Changed

- Registered the OpenZalo thread-binding hooks (`subagent_spawning`, `subagent_delivery_target`, `subagent_ended`) only on OpenClaw hosts older than 2026.8.1. OpenClaw 2026.8.1 removed `subagent_spawning` and only binds subagents on channels that open a separate thread, so `sessions_spawn` with `thread: true` is unavailable on OpenZalo there; use the default `mode="run"`. Older hosts keep the existing behavior and `channels.openzalo.threadBindings` settings.

## 2026.5.5

### Added

- Shipped compiled runtime entries (`dist/index.js` and `dist/setup-entry.js`) and package metadata (`runtimeExtensions` and `runtimeSetupEntry`) so installed git/path packages run without TypeScript runtime-output warnings.

### Fixed

- Kept the bundled `openzca` skill available independently of `channels.openzalo.enabled`, preventing `openclaw doctor --fix` from permanently disabling the skill before the channel is enabled.

## 2026.4.24-2

### Fixed

- Resolved Windows `openzca.cmd` and `zca.cmd` shims to the underlying Node CLI before spawning, preserving spaced Zalo message text as a single argument.
- Added Windows spawn resolver coverage for global npm, local `.bin`, PATH lookup, and guarded `cmd.exe` fallback cases.

## 2026.4.24-1

### Fixed

- Included the routed agent workspace in OpenZalo inbound reply media roots, fixing group replies that emit workspace-relative `MEDIA:media/outbound/...` attachments.

## 2026.4.24

### Fixed

- Resolved OpenClaw `MEDIA:media/outbound/...` reply attachments against the state media store before invoking `openzca`, fixing generated image delivery in OpenZalo group chats.
- Forwarded host-provided media access metadata through the OpenZalo outbound adapter so workspace-relative media paths can be loaded by the shared OpenClaw media pipeline.

## 2026.4.23

### Changed

- Aligned OpenZalo reply media delivery with OpenClaw's shared payload media sequencing helper while preserving OpenZalo-specific dedupe, receipt tracking, and caption handling.
- Added opt-in reply media trace logging for diagnosing payload normalization and delivery paths.

### Fixed

- Recovered stripped `MEDIA:` directives from the active OpenClaw session when the channel receives a text-only reply payload, allowing generated images to be delivered to Zalo instead of only sending the caption text.

## 2026.4.14

### Changed

- Aligned outbound local media handling with the host OpenClaw media pipeline by staging media through the shared loader before invoking `openzca`.
- Added a compatibility layer for standalone extension testing while preferring OpenClaw-managed temp media roots when available.
- Updated the bundled `openzca` skill docs to describe the current media and voice-send behavior.

### Fixed

- Allowed OpenClaw temp TTS media under the preferred OpenClaw temp root by default.
- Preserved relative `mediaPath` resolution against allowed roots before staging outbound media.
- Kept voice replies voice-only instead of sending an extra text message after a successful voice send.
- Removed the generic fallback that retried failed media sends as `msg upload`, so voice and other media sends now fail fast and surface the original error.

## 2026.3.31

- Previous packaged release.
