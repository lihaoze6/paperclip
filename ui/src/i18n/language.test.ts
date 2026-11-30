import { describe, expect, it } from "vitest";
import { pluralSuffix, setLanguagePreference, resolveLanguage } from ".";

describe("language selection", () => {
  it("honors explicit choices before browser preferences", () => {
    expect(resolveLanguage("en", ["zh-CN"])).toBe("en");
    expect(resolveLanguage("zh-CN", ["en-US"])).toBe("zh-CN");
  });

  it("uses the first supported browser language and falls back to English", () => {
    expect(resolveLanguage("system", ["fr", "zh-TW", "en-US"])).toBe("zh-CN");
    expect(resolveLanguage("system", ["en-GB", "zh-CN"])).toBe("en");
    expect(resolveLanguage("system", ["fr"])).toBe("en");
  });
});


it("uses English plural suffixes and omits them in Chinese without changing counts", () => {
  try {
    setLanguagePreference("en");
    expect([0, 1, 2].map(pluralSuffix)).toEqual(["s", "", "s"]);
    setLanguagePreference("zh-CN");
    expect([0, 1, 2].map(pluralSuffix)).toEqual(["", "", ""]);
  } finally { setLanguagePreference("system"); }
});
