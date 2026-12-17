import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  getSessionToken: vi.fn(),
  setSessionToken: vi.fn(),
  setUserInfo: vi.fn(),
}));

vi.mock("react-native", () => ({ Platform: { OS: "android" } }));
vi.mock("@/constants/api", () => ({ getApiBaseUrl: () => "https://api.example.test" }));
vi.mock("@/lib/_core/auth", () => authMocks);

import { loginAccount } from "@/lib/_core/api";

const testUser = {
  id: 7,
  openId: "firebase-user",
  name: "Test User",
  email: "test@example.test",
  loginMethod: "email/password",
  lastSignedIn: "2026-12-06T00:00:00.000Z",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("native session persistence", () => {
  it("revokes the issued server session when SecureStore cannot persist its token", async () => {
    authMocks.getSessionToken.mockResolvedValue(null);
    authMocks.setSessionToken.mockRejectedValue(new Error("SecureStore unavailable"));
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ user: testUser, sessionToken: "issued-session-token" }))
      .mockResolvedValueOnce(jsonResponse({ success: true }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loginAccount({ identifier: "test@example.test", password: "long-test-password" }))
      .rejects.toThrow("SecureStore unavailable");

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toBe("https://api.example.test/api/auth/logout");
    expect(fetchMock.mock.calls[1]?.[1]?.headers).toMatchObject({
      Authorization: "Bearer issued-session-token",
      "X-ManguCodes-Client": "native",
    });
    expect(authMocks.setUserInfo).not.toHaveBeenCalled();
  });

  it("does not report a native login as authenticated when the server omits the session token", async () => {
    authMocks.getSessionToken.mockResolvedValue(null);
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse({ user: testUser }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loginAccount({ identifier: "test@example.test", password: "long-test-password" }))
      .rejects.toThrow("Sign-in did not provide a secure session");

    expect(authMocks.setSessionToken).not.toHaveBeenCalled();
    expect(authMocks.setUserInfo).not.toHaveBeenCalled();
  });

  it("surfaces generic invalid-credential feedback without persisting a session", async () => {
    authMocks.getSessionToken.mockResolvedValue(null);
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse({
      code: "INVALID_CREDENTIALS",
      message: "Username/email or password is incorrect.",
    }, 401));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loginAccount({ identifier: "test@example.test", password: "incorrect-password" }))
      .rejects.toMatchObject({ message: "Username/email or password is incorrect.", code: "INVALID_CREDENTIALS", status: 401 });

    expect(authMocks.setSessionToken).not.toHaveBeenCalled();
    expect(authMocks.setUserInfo).not.toHaveBeenCalled();
  });
});
