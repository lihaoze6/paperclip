import { afterEach, describe, expect, it } from "vitest";
import { setLanguagePreference } from ".";
import { localizedLabel, localizedDescription } from "./labels";

afterEach(() => { setLanguagePreference("system"); });

describe("source-owned label translations", () => {
  it("translates only the display while retaining option identity", () => {
    const option = { value: "cancelled", label: "Cancel", labelKey: "common.cancel" };
    setLanguagePreference("zh-CN");
    expect(localizedLabel(option)).toBe("取消");
    expect(option).toEqual({ value: "cancelled", label: "Cancel", labelKey: "common.cancel" });
    setLanguagePreference("en");
    expect(localizedLabel(option)).toBe("Cancel");
  });

  it("retains user-supplied names even when they match an interface word", () => {
    setLanguagePreference("zh-CN");
    expect(localizedLabel({ label: "Cancel" })).toBe("Cancel");
    expect(localizedLabel({ label: "我的项目" })).toBe("我的项目");
    expect(localizedLabel(undefined)).toBeUndefined();
  });
});

it("translates only descriptions explicitly owned by the interface", () => {
  setLanguagePreference("zh-CN");
  expect(localizedDescription({ description: "Cancel", descriptionKey: "common.cancel" })).toBe("取消");
  expect(localizedDescription({ description: "Cancel" })).toBe("Cancel");
  expect(localizedDescription(undefined)).toBeUndefined();
});
