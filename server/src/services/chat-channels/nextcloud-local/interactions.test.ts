import { describe, expect, it } from "vitest";
import { parseNextcloudAnswer } from "./interactions.js";
const question = { id: "q1", prompt: "Choose", selectionMode: "single" as const, allowOther: false, options: [
  { id: "alpha", label: "Alpha" }, { id: "beta", label: "Beta" },
] };
describe("nextcloud-local text question answers", () => {
  it("maps numbered and labeled answers to canonical option IDs", () => {
    expect(parseNextcloudAnswer(question, "2")).toEqual({ questionId: "q1", optionIds: ["beta"] });
    expect(parseNextcloudAnswer(question, "Alpha")).toEqual({ questionId: "q1", optionIds: ["alpha"] });
  });
  it("handles multiple choices without interpreting them as free text", () => {
    expect(parseNextcloudAnswer({ ...question, selectionMode: "multi" }, "1, 2")).toEqual({ questionId: "q1", optionIds: ["alpha", "beta"] });
  });
  it("rejects custom text for a closed choice", () => {
    expect(() => parseNextcloudAnswer(question, "unlisted answer")).toThrow("Choose an option");
  });
  it("retains custom answers and canonical text whitespace", () => {
    expect(parseNextcloudAnswer({ ...question, allowOther: true }, "Custom")).toEqual({ questionId: "q1", optionIds: [], otherText: "Custom" });
    expect(parseNextcloudAnswer(question, " line 1\nline 2 ", true)).toEqual({ questionId: "q1", optionIds: [], otherText: " line 1\nline 2 " });
  });
  it("leaves required/optional skip validation to the canonical question validator", () => {
    expect(parseNextcloudAnswer(question, "skip")).toEqual({ questionId: "q1", optionIds: [] });
  });
});
