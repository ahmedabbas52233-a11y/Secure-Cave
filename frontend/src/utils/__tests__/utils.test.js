import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeStrength } from "../strength";
import { generatePassword } from "../generator";
import { generatePassphrase } from "../passphrase";
import { randomIndex } from "../random";

const SYMBOLS = /[^a-zA-Z0-9]/;

describe("analyzeStrength", () => {
  it("gives an empty password a score of 0", () => {
    expect(analyzeStrength("").score).toBe(0);
  });

  it("rates a short, lowercase password as very weak", () => {
    expect(analyzeStrength("abc").label).toBe("Very Weak");
  });

  it("rates a long password with every character type as very strong", () => {
    expect(analyzeStrength("Tr0ub4dor&3-Horse!").label).toBe("Very Strong");
  });

  it("never scores a longer version of a password lower", () => {
    expect(analyzeStrength("Abc1!xyzQ").score).toBeLessThanOrEqual(
      analyzeStrength("Abc1!xyzQ-longer-pass").score,
    );
  });
});

describe("generatePassword", () => {
  it("returns the requested length", () => {
    expect(generatePassword(20)).toHaveLength(20);
    expect(generatePassword(8)).toHaveLength(8);
  });

  it("leaves out symbols when they are turned off", () => {
    for (let i = 0; i < 300; i++) {
      const pw = generatePassword(16, { upper: true, lower: true, nums: true, syms: false });
      expect(pw).not.toMatch(SYMBOLS);
    }
  });

  it("uses only digits when only digits are allowed", () => {
    expect(generatePassword(12, { upper: false, lower: false, nums: true, syms: false })).toMatch(/^\d{12}$/);
  });

  it("returns an empty string when every option is off", () => {
    expect(generatePassword(16, { upper: false, lower: false, nums: false, syms: false })).toBe("");
  });

  it("does not repeat itself", () => {
    expect(generatePassword(24)).not.toBe(generatePassword(24));
  });
});

describe("generatePassphrase", () => {
  it("joins the requested number of words with the separator", () => {
    const words = generatePassphrase(4, ".").split(".");
    expect(words).toHaveLength(4);
    words.forEach((w) => expect(w).toMatch(/^[a-z]+$/));
  });

  it("defaults to five words joined by hyphens", () => {
    expect(generatePassphrase().split("-")).toHaveLength(5);
  });
});

describe("randomIndex", () => {
  afterEach(() => vi.restoreAllMocks());

  it("always returns an integer in [0, n), including for n = 1", () => {
    expect(randomIndex(1)).toBe(0);
    for (const n of [2, 10, 88, 240, 1000]) {
      for (let i = 0; i < 200; i++) {
        const v = randomIndex(n);
        expect(Number.isInteger(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThan(n);
      }
    }
  });

  it("rejects bad sizes", () => {
    for (const n of [0, -1, 1.5, NaN]) expect(() => randomIndex(n)).toThrow(RangeError);
  });

  it("throws away random values in the biased tail instead of folding them", () => {
    // 2^32 % 88 = 48, so 4294967248 and above would favour the first 48 characters.
    const draws = [4294967295, 4294967248, 4294967247];
    const spy = vi.spyOn(crypto, "getRandomValues").mockImplementation((buf) => {
      buf[0] = draws.shift();
      return buf;
    });
    expect(randomIndex(88)).toBe(4294967247 % 88);
    expect(spy).toHaveBeenCalledTimes(3);
  });
});
