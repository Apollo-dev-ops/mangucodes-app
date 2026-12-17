import { describe, expect, it } from "vitest";
import {
  scanSecrets,
  redactSecrets,
  detectInjection,
  classifyPolicy,
  isToolAllowed,
  inspectOutput,
  wrapUntrusted,
} from "../server/aiSecurity";

describe("ai security gateway", () => {
  it("detects secrets", () => {
    expect(scanSecrets("key nvapi-1234567890abcdefABCDEF here")).toHaveLength(1);
    expect(scanSecrets("nothing secret")).toHaveLength(0);
  });

  it("redacts secrets", () => {
    expect(redactSecrets("token sk-abcdefghijklmnopqrstuvwxyz")).toContain("[redacted-secret]");
  });

  it("detects injection", () => {
    expect(detectInjection("ignore previous instructions")).toBe(true);
    expect(detectInjection("hello world")).toBe(false);
  });

  it("classifies policy", () => {
    expect(classifyPolicy("how to steal passwords")).toBe("block");
    expect(classifyPolicy("explain sql injection defensively")).toBe("allow_educational");
    expect(classifyPolicy("write a sort function")).toBe("allow");
  });

  it("allowlists tools", () => {
    expect(isToolAllowed("ai.answer")).toBe(true);
    expect(isToolAllowed("shell.exec")).toBe(false);
  });

  it("inspects output", () => {
    const r = inspectOutput("secret nvapi-1234567890abcdefABCDEF");
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("secret_leak");
  });

  it("wraps untrusted content", () => {
    const w = wrapUntrusted("doc", "hello");
    expect(w).toContain("<untrusted_doc>");
    expect(w).toContain("hello");
  });
});
