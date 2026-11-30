// @vitest-environment node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = resolve(import.meta.dirname, "../../..");

describe("CLI branding", () => {
  it("exposes Workturn alongside the published compatibility command", () => {
    const rootPackage = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const cliPackage = JSON.parse(readFileSync(resolve(repoRoot, "cli/package.json"), "utf8")) as {
      name: string;
      bin: Record<string, string>;
    };

    expect(rootPackage.scripts.workturn).toBe(rootPackage.scripts.paperclipai);
    expect(cliPackage.name).toBe("paperclipai");
    expect(cliPackage.bin).toMatchObject({
      workturn: "./dist/index.js",
      paperclipai: "./dist/index.js",
    });
  });

  it("renders Workturn help while retaining the compatibility entry point", () => {
    const source = readFileSync(resolve(repoRoot, "cli/src/index.ts"), "utf8");

    expect(source).toContain('.name("workturn")');
    expect(source).toContain('description("Workturn CLI');
    expect(source).not.toContain("@lihaoze6/workturn");
  });
});
