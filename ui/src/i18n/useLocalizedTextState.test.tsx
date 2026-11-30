// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setLanguagePreference } from ".";
import { useLocalizedTextState } from "./useLocalizedTextState";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("localized form messages", () => {
  let container: HTMLDivElement;
  let root: Root;
  let setMessage: ReturnType<typeof useLocalizedTextState<string | null>>[1];
  const submit = vi.fn();

  function Form() {
    const [raw, setter, display] = useLocalizedTextState<string | null>(null);
    const [draft] = useState("Unsaved work");
    setMessage = setter;
    return <><input aria-label="draft" value={draft} readOnly /><output data-raw>{raw}</output><output data-display>{display(raw)}</output><button onClick={() => submit(raw)}>Submit</button></>;
  }

  beforeEach(() => {
    submit.mockClear();
    container = document.createElement("div");
    root = createRoot(container);
    act(() => { setLanguagePreference("en"); root.render(<Form />); });
  });
  afterEach(() => {
    act(() => { root.unmount(); setLanguagePreference("system"); });
  });

  it("updates an existing validation message while retaining control values and the draft", () => {
    const draft = container.querySelector("input");
    act(() => setMessage.fromSource({ value: "Cancel", key: "common.cancel" }));
    act(() => { setLanguagePreference("zh-CN"); });
    expect(container.querySelector("[data-display]")?.textContent).toBe("取消");
    expect(container.querySelector("[data-raw]")?.textContent).toBe("Cancel");
    expect(container.querySelector("input")).toBe(draft);
    expect(draft?.value).toBe("Unsaved work");
    act(() => container.querySelector("button")!.click());
    expect(submit).toHaveBeenCalledWith("Cancel");
  });

  it("does not translate a raw diagnostic even when its text matches a known message", () => {
    act(() => setMessage.fromSource({ value: "Cancel", key: "common.cancel" }));
    act(() => { setLanguagePreference("zh-CN"); });
    act(() => setMessage(previous => previous));
    expect(container.querySelector("[data-display]")?.textContent).toBe("取消");
    act(() => setMessage("Cancel"));
    expect(container.querySelector("[data-display]")?.textContent).toBe("Cancel");
  });

  it("takes an interpolation snapshot and retains the English source value", () => {
    const values = { amount: "$1.23" };
    act(() => setMessage.fromSource({ key: "format.monthlyBudget", values }));
    values.amount = "$9.99";
    act(() => { setLanguagePreference("zh-CN"); });
    expect(container.querySelector("[data-display]")?.textContent).toBe("$1.23/月");
    expect(container.querySelector("[data-raw]")?.textContent).toBe("$1.23/mo");
  });
});
