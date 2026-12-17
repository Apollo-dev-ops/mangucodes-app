# Bot Automation Design (Commons Moderation and Integrations)

Status: Core implemented (schema, bot auth, scopes, audit, rate limits, event queue, Freebuff AI, spam classifier, tests). Next: wire event worker and community procedures for bot actors.

## 1. Goal

Add automated bots to Commons. Bots help with moderation and integrations. Bots are not human users. Bots act only within the limits in this document. AI for bots uses Freebuff, not NVIDIA.

## 2. Scope (v1)

In scope:
- Moderation bots: auto-delete spam, auto-mute on repeated abuse, auto-report to moderators.
- Announcement bots: post scheduled or triggered messages to channels.
- Integration bots: receive webhook events, post summaries to channels.
- Audit bots: log all bot actions to an audit table.

Out of scope (v1):
- Voice, video, or file bots.
- Bots that read private DMs.
- Bots that change user roles or delete communities.
- Bots that act outside Commons (no email, SMS, or external chat).

## 3. Bot Identity

- A bot is a row in `users` with a new flag `isBot = true`.
- A bot has a profile in `commons_profiles` like a user.
- A bot cannot sign in with a password. A bot uses an API token.
- A bot token is stored hashed in a new table `bot_tokens`.
- A bot token is shown once at creation. It is never shown again.

## 4. Permissions

### 4.1 Scopes

Each bot has a list of scopes. A scope is a short name for one allowed action.

Moderation scopes:
- `mod.read_reports` — read the report queue
- `mod.resolve_reports` — resolve a report
- `mod.delete_message` — delete a message
- `mod.mute_member` — mute a member
- `mod.warn_member` — send a warning

Integration scopes:
- `int.post_message` — post a message to a channel
- `int.read_public_channels` — read public channel messages
- `int.receive_webhook` — accept incoming webhook events

Admin scopes (human only, bots never get these):
- `admin.delete_community`
- `admin.change_roles`
- `admin.read_private_dms`

### 4.2 Grant rules

- A bot gets scopes only from a community owner or admin.
- A bot cannot grant scopes to itself or to another bot.
- A bot cannot change its own scopes.
- Removing a scope takes effect on the next request.

### 4.3 Community binding

- A bot is bound to one or more communities.
- A bot cannot act in a community it is not bound to.
- A bot cannot act in a DM conversation.

## 5. Safety Limits

### 5.1 Rate limits

- Per bot: 30 actions per minute, 500 per hour, 5000 per day.
- Per channel: 10 bot messages per minute.
- Per member: a bot may mute or warn a member at most 3 times per 24 hours.

### 5.2 Content limits

- A bot message is at most 4000 characters.
- A bot cannot post more than 5 messages in a row in one channel.
- A bot must wait 2 seconds between messages in the same channel.

### 5.3 Human-in-the-loop

- Auto-delete requires a moderator to review within 24 hours. If not reviewed, the message is restored.
- Auto-mute longer than 24 hours requires moderator approval.
- Any action on a message from a moderator or admin is blocked.

### 5.4 Kill switch

- Each community has a `botsEnabled` flag. Setting it to false stops all bots in that community.
- Each bot has an `enabled` flag. Setting it to false stops that bot everywhere.
- A bot that fails 10 times in 5 minutes is auto-disabled.

### 5.5 Audit

- Every bot action is written to `bot_audit_log`.
- The log stores: bot id, community id, action, target id, reason, timestamp.
- The log is read-only. Bots cannot edit or delete it.

## 6. Integration Points

### 6.1 Inbound events

Bots react to these events:
- `message.created`
- `message.reported`
- `member.joined`
- `member.banned`
- `webhook.received`

Events are delivered through a simple queue table `bot_event_queue`.

### 6.2 Outbound actions

Bots call existing tRPC procedures where possible:
- `community.deleteMessage` (with bot auth)
- `community.muteMember`
- `community.postToChannel`

New procedures needed:
- `bots.create`, `bots.update`, `bots.disable`
- `bots.grantScope`, `bots.revokeScope`
- `bots.listAuditLog`

### 6.3 Webhooks

- A community can register webhook URLs.
- Webhook payloads are signed with HMAC-SHA256.
- Failed deliveries are retried 3 times with backoff.
- Webhook secrets are stored encrypted at rest.

### 6.4 AI (Freebuff)

- Bots that need AI use the Freebuff AI service, not NVIDIA.
- AI is used only for classification (spam, abuse) and summarisation.
- AI never decides a final action. It returns a score. A rule or a human decides.
- AI input is limited to public channel text. No private data.

#### 6.4.1 Request shape

The bot sends this JSON to the Freebuff AI service:

```
POST {FREEBUFF_AI_URL}/v1/assist
Content-Type: application/json
Authorization: Bearer {FREEBUFF_AI_KEY}

{
  "task": "classify" | "summarise",
  "text": "string, max 4000 characters",
  "labels": ["spam", "abuse", "clean"],
  "context": {
    "communityId": 123,
    "channelId": 456,
    "messageId": 789
  }
}
```

Rules for the request:
- `task` is required. Use `classify` for moderation. Use `summarise` for digests.
- `text` is required. It is the public message text only. Strip user mentions of private data before sending.
- `labels` is required for `classify`. It lists the labels to score.
- `context` is optional. It helps the service log and rate-limit. It never includes private fields.

#### 6.4.2 Response shape

The service returns this JSON:

```
{
  "task": "classify" | "summarise",
  "scores": {
    "spam": 0.91,
    "abuse": 0.12,
    "clean": 0.05
  },
  "summary": "string or null",
  "model": "freebuff-model-name",
  "latencyMs": 340
}
```

Rules for the response:
- `scores` contains one number per requested label. Each number is between 0.0 and 1.0.
- `summary` is a short text for `summarise` tasks. It is null for `classify` tasks.
- `model` names the model that answered. It is stored in the audit log.
- `latencyMs` is the service time. It is stored for monitoring.

#### 6.4.3 Timeout behavior

- The bot waits at most 5 seconds for a response.
- If the service does not answer in 5 seconds, the bot retries once after 1 second.
- If the retry also fails, the bot skips the AI step and uses rules only.
- The bot logs the failure with the error type and latency.
- The bot does not block the event queue while waiting. It marks the event as `deferred` and moves on.

#### 6.4.4 How bot rules decide actions from AI scores

- Each bot has a config with thresholds per label. Example: `spam: 0.8`, `abuse: 0.7`.
- After a classify call, the bot reads the scores.
- If a score is greater than or equal to its threshold, that label is a candidate.
- If no label is a candidate, the bot takes no action.
- If one label is a candidate, the bot applies the mapped action. The mapping is set by the community admin. Example: `spam -> delete + report`.
- If more than one label is a candidate, the bot picks the label with the highest score. If scores are equal, it picks the more severe label. Severity order is: `abuse` > `spam` > `clean`.
- The bot then checks all safety limits (rate limits, cooldowns, human-in-the-loop) before acting.
- If a limit blocks the action, the bot logs `blocked_by_limit` and stops.
- AI scores are stored in `bot_audit_log` with the action. This allows later review.
- A human moderator can override any AI-based decision within 24 hours.

## 7. Data Model (additive)

New tables:
- `bots` (id, userId, name, enabled, createdAt)
- `bot_tokens` (id, botId, tokenHash, createdAt, revokedAt)
- `bot_scopes` (id, botId, communityId, scope, grantedBy, grantedAt)
- `bot_audit_log` (id, botId, communityId, action, targetType, targetId, reason, createdAt)
- `bot_event_queue` (id, eventType, payload, status, createdAt)
- `community_webhooks` (id, communityId, url, secretEncrypted, enabled, createdAt)

## 8. Failure Modes

- If Freebuff AI is down, bots skip AI steps and use rules only.
- If the database is down, bots stop and log nothing until it returns.
- If a bot token is leaked, revoke it. All actions stop for that token.

## 9. Open Questions (Resolved)

1. Should bots appear in member lists or be hidden?
   Answer: Hidden from public member lists by default. Shown to community admins in a separate "Bots" section.
   Reason: Bots are not people. Hiding them keeps member lists clean.

2. Should bot messages be editable by moderators?
   Answer: No. Bot messages cannot be edited. A moderator may delete them.
   Reason: Editing would break the audit trail.

3. Should there be a bot marketplace or only community-created bots?
   Answer: Community-created bots only in v1. A marketplace is out of scope.
   Reason: Keep control and safety in the first version.

## 10. Next Steps (not now)

1. Review this design with the team.
2. Write the database migration.
3. Add bot auth middleware.
4. Implement one simple bot (spam filter) end to end.
5. Add tests for permissions and rate limits.