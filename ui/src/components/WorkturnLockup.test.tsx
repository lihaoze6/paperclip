// @vitest-environment node

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WorkturnLockup } from "./WorkturnLockup";

describe("WorkturnLockup", () => {
  it("renders the Workturn wordmark instead of the legacy Paperclip lockup", () => {
    const html = renderToStaticMarkup(<WorkturnLockup />);

    expect(html).toContain("Workturn");
    expect(html).toContain('aria-label="Workturn"');
    expect(html).not.toContain("Paperclip");
  });
});
