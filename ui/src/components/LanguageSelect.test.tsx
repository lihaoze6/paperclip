// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageSelect } from "./LanguageSelect";
import { i18n, setLanguagePreference, useTranslation } from "@/i18n";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function EditingSurface() {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("Unsaved draft");
  return <><LanguageSelect /><LanguageSelect /><input aria-label="draft" value={draft} onChange={event => setDraft(event.target.value)} /><h1>{t("profile.title")}</h1></>;
}

describe("language selection", () => {
  let container: HTMLDivElement;
  let root: Root;
  beforeEach(async () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => { setLanguagePreference("en"); root.render(<EditingSurface />); });
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await act(async () => { root.unmount(); setLanguagePreference("system"); });
    container.remove();
  });

  it("changes mounted text and all selectors without replacing the draft input", async () => {
    const input = container.querySelector("input")!;
    input.focus();
    const select = container.querySelector("select")!;
    await act(async () => {
      select.value = "zh-CN";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelector("h1")?.textContent).toBe("个人资料");
    expect([...container.querySelectorAll("select")].map(item => item.value)).toEqual(["zh-CN", "zh-CN"]);
    expect(container.querySelector("input")).toBe(input);
    expect(input.value).toBe("Unsaved draft");
    expect(localStorage.getItem("paperclip.language")).toBe("zh-CN");
    expect(document.documentElement.lang).toBe("zh-CN");
  });

  it("synchronizes preferences received from another tab", async () => {
    await act(async () => {
      localStorage.setItem("paperclip.language", "zh-CN");
      window.dispatchEvent(new StorageEvent("storage", { key: "paperclip.language", newValue: "zh-CN" }));
    });
    expect(container.querySelector("h1")?.textContent).toBe("个人资料");
    expect(i18n.language).toBe("zh-CN");
  });

  it("switches for this session and reports when persistence fails", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage unavailable"); });
    const select = container.querySelector("select")!;
    await act(async () => {
      select.value = "zh-CN";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelector("h1")?.textContent).toBe("个人资料");
    expect(container.querySelector('[role="status"]')?.textContent).toContain("无法保存");
  });
});
