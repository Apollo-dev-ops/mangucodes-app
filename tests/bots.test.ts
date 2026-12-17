import { describe, expect, it } from "vitest";
import {
  checkBotRateLimit,
  isAdminScope,
  verifyWebhookSignature,
  BOT_LIMITS,
} from "../server/bots";

describe("bot safety limits", () => {
  it("allows actions within limits", () => {
    const botId = 7001;
    expect(checkBotRateLimit(botId).ok).toBe(true);
  });

  it("blocks after per-bot minute limit", () => {
    const botId = 7002;
    for (let i = 0; i < BOT_LIMITS.perBotMinute; i++) {
      expect(checkBotRateLimit(botId).ok).toBe(true);
    }
    const blocked = checkBotRateLimit(botId);
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toContain("minute");
  });

  it("blocks per-channel limit independently", () => {
    const botId = 7003;
    const channelId = 9001;
    for (let i = 0; i < BOT_LIMITS.perChannelMinute; i++) {
      expect(checkBotRateLimit(botId, channelId).ok).toBe(true);
    }
    const blocked = checkBotRateLimit(botId, channelId);
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toContain("channel");
  });

  it("blocks per-member action limit", () => {
    const botId = 7004;
    const memberId = 42;
    for (let i = 0; i < BOT_LIMITS.perMemberPerDay; i++) {
      expect(checkBotRateLimit(botId, undefined, memberId).ok).toBe(true);
    }
    const blocked = checkBotRateLimit(botId, undefined, memberId);
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toContain("member");
  });
});

describe("bot scope rules", () => {
  it("marks admin scopes as forbidden to bots", () => {
    expect(isAdminScope("admin.delete_community")).toBe(true);
    expect(isAdminScope("admin.change_roles")).toBe(true);
    expect(isAdminScope("admin.read_private_dms")).toBe(true);
    expect(isAdminScope("mod.delete_message")).toBe(false);
    expect(isAdminScope("int.post_message")).toBe(false);
  });
});

describe("webhook signature", () => {
  it("verifies a valid HMAC-SHA256 signature", () => {
    const { createHmac } = require("node:crypto");
    const secret = "s3cr3t";
    const body = '{"event":"message.created"}';
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyWebhookSignature(secret, body, sig)).toBe(true);
  });

  it("rejects a tampered body", () => {
    const { createHmac } = require("node:crypto");
    const secret = "s3cr3t";
    const body = '{"event":"message.created"}';
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyWebhookSignature(secret, '{"event":"x"}', sig)).toBe(false);
  });

  it("rejects a wrong secret", () => {
    const { createHmac } = require("node:crypto");
    const body = '{"event":"message.created"}';
    const sig = createHmac("sha256", "other").update(body).digest("hex");
    expect(verifyWebhookSignature("s3cr3t", body, sig)).toBe(false);
  });
});
