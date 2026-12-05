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
| S1 | `S1-claude-code.md` | Exported 2026-12-05 (lines 1–528 of the combined export) |
| S2 | `S2-claude-code.md` | Exported 2026-12-05 (lines 529–3398 of the combined export) |
| S3 | `S3-claude-code.md` | Exported 2026-12-05 (an earlier `/export` attempt failed because extra text was included in the filename). Trimmed to the S3 part; see note below. |
| S4 | `S4-claude-code.md` | Exported 2026-12-05, trimmed to the S4 part (see note below) |
| S5 | `S5-claude-code.md` | Exported 2026-12-05, trimmed to the S5 part (see note below) |
| S6 | `S6-claude-code.md` | Exported 2026-12-05; S1..S5 prefix (540,970 bytes) verified byte-identical and removed |
| S7 | `S7-claude-code.md` | Exported 2026-12-05; S1..S6 prefix (691,171 bytes) verified byte-identical and removed |
| S8 | `S8-claude-code.md` | Pending export by developer |
| S9 | `S9-claude-code.md` | Pending export by developer |

## Note on S1 / S2
S1 and S2 happened in one continuous Claude Code conversation, so `/export` produced a single file containing both. A separate S2 export command reported success but wrote no file. The single export was split at the first line of the S2 prompt ("Continue the Kadak Chai Co. …") **without changing any content**; `cat S1-claude-code.md S2-claude-code.md` is byte-identical to the original export. Later exports of this same conversation will again contain earlier sessions; only the new part is kept for each new session file.

Privacy check before committing: no personal email, API keys or passwords found. The only email addresses are fictional `@example.com` mock data.

## Note on S3
`/export` of the continuing conversation again contained S1 and S2 at the start. Its first 216,964 bytes were checked to be byte-identical to `S1-claude-code.md` + `S2-claude-code.md` and removed. The file was then cut just before the Phase 3 prompt ("Start Phase 3: Backend Development …"), which belongs to S4. `cat S1 S2 S3 <remaining S4 part>` reproduces the original export byte-for-byte. Nothing inside the S3 part was edited.

## Note on S4 / S5
Both were exported after S5, so each export contained the whole conversation (the S5 export is the S4 export plus the `/export` line). The first 278,269 bytes were checked to be byte-identical to `S1` + `S2` + `S3` and removed. The rest was split at the S5 prompt ("AI Moderation Integration for Kadak Chai Co."). `cat S1 S2 S3 S4 S5` reproduces the S5 export byte-for-byte. The conversation was automatically compacted during S4 ("Compacted while idle"), so the export shows a summary at that point instead of every earlier S4 message; nothing was edited by hand. Privacy check: no API key, database password or email address; the only name is the `candidate` field of `AI_SESSIONS.json`.
