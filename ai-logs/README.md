# AI Conversation Logs

Real, exported AI conversations, one file per session, numbered in order:

```
S1-claude-code.md
S2-claude-code.md
S3-<tool>.md
...
```

## How to export a Claude Code session
At the end of a session, run this in Claude Code:

```
/export ai-logs/S1-claude-code.md
```

(or `/export` and choose a file, then move it here and rename it).

## Rules
- Paste exports as-is. Do not edit the conversation content.
- **Before committing, check each export for secrets** (API keys, passwords, `DATABASE_URL` values, personal email addresses) and redact them as `[REDACTED]`.
- The session ID (`S1`, `S2`, …) must match the `id` in `AI_SESSIONS.json`.

## Status
| Session | File | Status |
|---------|------|--------|
| S1 | `S1-claude-code.md` | Pending export by developer |
| S2 | `S2-claude-code.md` | Pending export by developer |
