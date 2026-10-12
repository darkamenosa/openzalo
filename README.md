# @tuyenhx/openzalo

OpenClaw channel plugin for Zalo personal accounts via `openzca` CLI.

> Warning: this is an unofficial personal-account automation integration. Use at your own risk.

## AI Install Metadata

- Plugin id: `openzalo`
- Channel id: `openzalo`
- Package name: `@tuyenhx/openzalo`
- Required external binary: `openzca`
- Optional external binary for `/acp` support: `acpx`

## Bundled Skills

This plugin now bundles one optional skill (auto-discovered from `./skills`):

- `openzca`: advanced `openzca` CLI workflows, with DB-backed reads for summaries, history, and search.

### Owner/Admin Usage Guidance for `openzca` Skill

`openzca` is installed at workspace/plugin level, not per-sender.  
So "owner-only" should be enforced by runtime policy, not by skill installation.

Recommended setup:

1. Keep general agents on `tools.profile: "messaging"` (no `exec`).
2. Grant `exec` only to a dedicated admin agent.
3. In OpenZalo group config, use `allowFrom` + `skills` filter to expose advanced skills only in admin-controlled groups.
4. Use normal OpenZalo `message` actions for routine operations; use the bundled `openzca` skill when you want the full playbook or raw CLI workflows.

## Prerequisites

- OpenClaw Gateway is installed and running. Recent OpenClaw releases refuse to run on older Node versions (OpenClaw 2026.9.9 and newer need Node `>=24.16.0 <25` or `>=26.1.0`); check the `engines` field of the release you install.
- `openzca` is installed and available in `PATH` (or configure `channels.openzalo.zcaBinary`).
- For local voice files that must play reliably on mobile clients, configure `OPENZCA_VOICE_PUBLISH_CMD` on the gateway host and make sure `ffmpeg` is installed there too.
- If you want OpenZalo ACP-local sessions via `/acp`, install `acpx` too.
- You can authenticate with your Zalo account on the gateway machine.

Example direct login with `openzca`:

```bash
openzca --profile default auth login
```

Example `acpx` install for `/acp` support:

```bash
npm i -g acpx
```

Verify:

```bash
which acpx
acpx --help
```

## Install (npm)

Use this after `@tuyenhx/openzalo` is published:

```bash
openclaw plugins install @tuyenhx/openzalo
```

To force ClawHub as the source once the package is listed there:

```bash
openclaw plugins install clawhub:@tuyenhx/openzalo
```

## Install (local checkout)

From the OpenClaw repo root:

```bash
openclaw plugins install ./extensions/openzalo
```

Or from this plugin directory:

```bash
openclaw plugins install .
```

OpenClaw 2026.8.1 and newer ask you to confirm npm and local-path install sources (they are outside ClawHub review) and to approve plugin capabilities. Non-interactive installs from those sources must pass both flags, for example `openclaw plugins install @tuyenhx/openzalo --force --accept-capabilities`; `clawhub:` installs skip the source confirmation, and non-interactive `plugins update` and `plugins enable` need `--accept-capabilities` but not `--force`.

Restart Gateway after installation.

## Publishing Notes

- OpenClaw plugin installs can resolve from ClawHub or npm.
- Newer `clawhub` CLI builds can publish native plugin packages with `clawhub package publish`.
- To distribute this plugin, publish the package itself; users can then install it with `openclaw plugins install @tuyenhx/openzalo` or `openclaw plugins install clawhub:@tuyenhx/openzalo` when available there.
- The bundled `skills/openzca` skill can be published separately with the `clawhub` CLI if you want it discoverable as a standalone skill too.

## Quick Start

1. Login account for this channel:

```bash
openclaw channels login --channel openzalo
# optional multi-account
openclaw channels login --channel openzalo --account work
```

2. Add channel config:

```json5
{
  channels: {
    openzalo: {
      enabled: true,
      profile: "default",
      dmPolicy: "pairing",
      groupPolicy: "allowlist",
      groupAllowFrom: ["<GROUP_ID>"],
    },
  },
}
```

Or via CLI:

```bash
openclaw channels add --channel openzalo --account default
```

3. Send test message:

```bash
openclaw message send --channel openzalo --target <userId> --message "Hello from OpenClaw"
openclaw message send --channel openzalo --target group:<groupId> --message "Hello group"
openclaw message send --channel openzalo --target group:<groupId> --message "Hi @Alice Nguyen and @123456789"
```

For group sends, plain `@Name` and `@userId` are forwarded to `openzca` and become native Zalo mentions.
For native mentions, do not guess. Only tag when you already have an exact unique member id or name from context or from the user.

## ACPX (`/acp`) Support

This plugin can bind the current OpenZalo conversation to a local ACPX session without changing OpenClaw core.

Install `acpx` first:

```bash
npm i -g acpx
```

If the gateway service cannot see your shell `PATH`, set `channels.openzalo.acpx.command` to the absolute path from `which acpx`.

Example config:

```json5
{
  channels: {
    openzalo: {
      acpx: {
        enabled: true,
        command: "/full/path/to/acpx", // or "acpx" if PATH is correct
        agent: "claude", // e.g. claude | codex
        cwd: "/Users/<you>/.openclaw/workspace",
        permissionMode: "approve-all", // approve-all | approve-reads | deny-all
        nonInteractivePermissions: "fail", // fail | deny
      },
    },
  },
}
```

Notes:

- `agent` is the ACPX agent id. For Claude Code, use `claude`. For Codex, use `codex`.
- `cwd` is the working directory ACPX will use for that conversation.
- `command` should be an absolute path if `/acp on` reports `acpx command not found`.

Supported OpenZalo ACP commands:

```text
/acp status
/acp on
/acp on claude cwd=/Users/<you>/.openclaw/workspace
/acp reset
/acp off
```

Behavior:

- `/acp on` binds the current conversation to a persistent ACPX session.
- `/acp status` shows whether the conversation is bound and reports session status.
- `/acp reset` recreates the ACPX session for the current conversation.
- `/acp off` unbinds the conversation and closes the ACPX session.

## Configuration

```json5
{
  channels: {
    openzalo: {
      enabled: true,
      profile: "default", // default: account id
      zcaBinary: "openzca", // or full path
      acpx: {
        enabled: true,
        command: "/full/path/to/acpx", // or "acpx" if PATH is correct
        agent: "claude", // e.g. claude | codex
        cwd: "/Users/<you>/.openclaw/workspace",
        permissionMode: "approve-all", // approve-all | approve-reads | deny-all
        nonInteractivePermissions: "fail", // fail | deny
      },

      // DM access: pairing | allowlist | open | disabled
      dmPolicy: "pairing",
      allowFrom: ["<OWNER_USER_ID>"],

      // Group access: allowlist | open | disabled
      groupPolicy: "allowlist",
      groupAllowFrom: ["<GROUP_ID>"],

      // Optional per-group overrides
      groups: {
        "<GROUP_ID>": {
          enabled: true,
          requireMention: true, // default true
          allowFrom: ["<ALLOWED_SENDER_ID>"],
          tools: {
            allow: ["group:messaging"],
            deny: ["group:fs", "group:runtime"],
          },
          toolsBySender: {
            "<OWNER_USER_ID>": { allow: ["group:runtime", "group:fs"] },
          },
          skills: ["skill-id"],
          systemPrompt: "Custom prompt for this group.",
        },
      },

      historyLimit: 12,
      dmHistoryLimit: 12, // optional (schema-supported)
      textChunkLimit: 1800,
      chunkMode: "length", // length | newline
      blockStreaming: false,
      mediaMaxMb: 25, // optional (schema-supported)
      markdown: {}, // optional (schema-supported)

      mediaLocalRoots: [
        "/Users/<you>/.openclaw/workspace",
        "/Users/<you>/.openclaw/media",
      ],
      sendTypingIndicators: true,

      // Only used on OpenClaw older than 2026.8.1 (see Notes).
      threadBindings: {
        enabled: true,
        spawnSubagentSessions: true,
        ttlHours: 24,
      },

      actions: {
        reactions: true,
        messages: true, // read/edit/unsend
        groups: true, // rename/add/remove/leave
        pins: true, // pin/unpin/list-pins
        memberInfo: true, // member-info
        groupMembers: true, // reserved
      },
    },
  },
}
```

## Multi-Account

`channels.openzalo.accounts.<accountId>` overrides top-level fields:

```yaml
channels:
  openzalo:
    enabled: true
    defaultAccount: default
    accounts:
      default:
        profile: default
        acpx:
          enabled: true
          command: /full/path/to/acpx
          agent: claude
          cwd: /Users/<you>/.openclaw/workspace
      work:
        profile: work
        enabled: true
```

Profile resolution is per account. If `zcaBinary` is not set, plugin uses:

1. `channels.openzalo[.accounts.<id>].zcaBinary`
2. `OPENZCA_BINARY` env var
3. `openzca`

If `acpx` is not set, OpenZalo ACP-local uses:

1. `channels.openzalo[.accounts.<id>].acpx.command`
2. `OPENZALO_ACPX_COMMAND` env var
3. `acpx`

Voice publishing is handled by `openzca`, not by OpenZalo directly. For local `msg voice` sends, `openzca` uses:

1. `OPENZCA_VOICE_PUBLISH_CMD` env var
2. legacy direct upload flow when that env var is unset or `ffmpeg` is unavailable

`OPENZCA_VOICE_PUBLISH_CMD` should point to a command available on the gateway host that accepts one local normalized audio file path and prints one final public `http(s)` URL to stdout.

## Target Format

- DM target: `<userId>`
- Group target: `group:<groupId>`
- Also accepted for groups: `g-<groupId>`, `g:<groupId>`
- Also accepted for DM/user targets: `user:<userId>`, `dm:<userId>`, `u:<userId>`, `u-<userId>`
- Channel prefixes like `openzalo:<target>` and `ozl:<target>` are normalized automatically.
- Legacy `zlu:<target>` remains accepted for backward compatibility.

Use `group:` for explicit group sends.

## Notes

- Inbound listener uses `openzca listen --raw --supervised` so OpenZalo owns restart policy and receives lifecycle heartbeats.
- Group messages require mention by default (`requireMention: true`) unless overridden.
- Authorized slash/bang control commands can still be processed in groups when access policy allows.
- Pairing mode sends approval code for unknown DM senders.
- Thread-bound subagent spawns (`sessions_spawn` with `thread: true`) work only on OpenClaw older than 2026.8.1, controlled by `channels.openzalo.threadBindings.*` (or per-account overrides). OpenClaw 2026.8.1 and newer only bind subagents on channels that open a separate thread, so OpenZalo skips its thread-binding hooks there; use the default `mode="run"`, which announces the result back to the requesting chat.
- Local media is restricted to allowed roots for safety.
- OpenZalo checks `mediaLocalRoots` before calling `openzca` for local media. That still applies even when `openzca` later publishes local voice files through `OPENZCA_VOICE_PUBLISH_CMD`.
- Public voice URLs are fine: if the upstream caller already provides a public audio URL, OpenZalo can pass it through to `openzca msg voice --url ...` without needing local media roots.

Default safe media roots (under `OPENCLAW_STATE_DIR` or `CLAWDBOT_STATE_DIR`, fallback `~/.openclaw`):

- `workspace`
- `media`
- `agents`
- `sandboxes`
- OpenClaw temp media under the preferred OpenClaw tmp root (typically `/tmp/openclaw`, with a secure host-specific fallback when needed)

## Troubleshooting

- `openzca not found`: install `openzca` or set `channels.openzalo.zcaBinary`.
- `acpx command not found`: install `acpx` (for example `npm i -g acpx`) or set `channels.openzalo.acpx.command` to the absolute `acpx` path.
- Auth check fails: run `openclaw channels login --channel openzalo` (or `openzca --profile <id> auth login`).
- Group message dropped: verify `groupPolicy`, `groupAllowFrom`, and `groups.<groupId>` allowlist.
- Group message dropped with allowlist configured: check `requireMention` and mention detection.
- Local media blocked: add absolute paths to `channels.openzalo.mediaLocalRoots`.
- Local voice sends work on web but fail on mobile: configure `OPENZCA_VOICE_PUBLISH_CMD` on the gateway host and ensure `ffmpeg` is installed for `openzca`.
