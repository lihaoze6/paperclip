// @vitest-environment node

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PaperclipLoading, WorkturnMark } from "./AnimatedPaperclipIcon";

describe("PaperclipLoading", () => {
  it("renders the Workturn W mark", () => {
    const html = renderToStaticMarkup(<WorkturnMark aria-label="Workturn" role="img" />);

    expect(html).toContain('aria-label="Workturn"');
    expect(html).toContain('d="M5 7.5 9 18l3-7 3 7 4-10.5"');
  });

  it("renders an accessible full-page loading state", () => {
    const html = renderToStaticMarkup(<PaperclipLoading />);

    expect(html).toContain('role="status"');
    expect(html).toContain("min-h-dvh");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('<span class="sr-only">Loading…</span>');
  });

  it("allows containing layouts to override the full-page height", () => {
    const html = renderToStaticMarkup(<PaperclipLoading className="min-h-0" />);

    expect(html).toContain("min-h-0");
    expect(html).not.toContain("min-h-dvh");
  });
});
