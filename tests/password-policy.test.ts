import { describe, expect, it } from "vitest";
import { assessPassword, isValidUsername, normalizeUsername } from "../shared/password-policy";

describe("shared account input policy", () => {
  it("accepts uppercase username typing while storing a lowercase canonical name", () => {
    expect(normalizeUsername(" Herman_M ")).toBe("herman_m");
    expect(isValidUsername(normalizeUsername("Herman_M"))).toBe(true);
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("name-with-dash")).toBe(false);
  });

  it("requires 8 characters, lowercase, uppercase, and a special symbol", () => {
    expect(assessPassword("aA1!xyz").allowed).toBe(false);
    expect(assessPassword("abcdefgh!1").allowed).toBe(false);
    expect(assessPassword("ABCDEFGH!1").allowed).toBe(false);
    expect(assessPassword("Abcdefg1").allowed).toBe(false);
    expect(assessPassword("T9v!mQ2z").allowed).toBe(true);
    expect(assessPassword("Violet river lanterns keep moving 48!").allowed).toBe(true);
  });

  it("allows a long unique password when it meets the required character rules", () => {
    const result = assessPassword("quiet river lanterns build morning bridges");
    expect(result.allowed).toBe(false);
    expect(result.hint).toContain("uppercase letter");
    expect(result.hint).toContain("special symbol");
  });

  it("rejects common phrases, repeated characters, and obvious sequences", () => {
    expect(assessPassword("passwordpassword1").allowed).toBe(false);
    expect(assessPassword("correct horse battery staple! 29").allowed).toBe(false);
    expect(assessPassword("aaaaaaaaaaaaaaaaa").allowed).toBe(false);
    expect(assessPassword("hermanhermanherman").allowed).toBe(false);
    expect(assessPassword("abcdefgHIJKLMN123").allowed).toBe(false);
    expect(assessPassword("a".repeat(257)).allowed).toBe(false);
  });
});
