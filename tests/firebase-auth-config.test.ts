import { describe, expect, it } from "vitest";
import { firebaseErrorCodeFromMessage } from "../server/_core/firebaseAuth";

describe("Firebase authentication configuration errors", () => {
  it("normalizes Google's plain-text invalid API-key response", () => {
    expect(firebaseErrorCodeFromMessage("API key not valid. Please pass a valid API key.")).toBe("API_KEY_INVALID");
  });

  it("preserves structured Firebase provider codes", () => {
    expect(firebaseErrorCodeFromMessage("OPERATION_NOT_ALLOWED")).toBe("OPERATION_NOT_ALLOWED");
    expect(firebaseErrorCodeFromMessage("CONFIGURATION_NOT_FOUND: provider is disabled")).toBe("CONFIGURATION_NOT_FOUND");
  });

  it("does not invent a provider code for an ordinary upstream message", () => {
    expect(firebaseErrorCodeFromMessage("upstream request failed")).toBeUndefined();
  });
});
