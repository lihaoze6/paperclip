import { readFileSync, readdirSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import en from "./locales/en.json";

function messageKeys(value: Record<string, unknown>, prefix = ""): Set<string> {
  const keys = new Set<string>();
  for (const [name, entry] of Object.entries(value)) {
    const key = prefix ? `${prefix}.${name}` : name;
    if (typeof entry === "string") keys.add(key);
    else for (const nested of messageKeys(entry as Record<string, unknown>, key)) keys.add(nested);
  }
  return keys;
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return /^(?:__tests__|__fixtures__|fixtures|artifact-directions)$/.test(entry.name) ? [] : sourceFiles(path);
    return /\.tsx?$/.test(path) && !/\.test[.-]/.test(path) ? [path] : [];
  });
}

describe("source translation keys", () => {
  it("resolves every static translation call and label metadata key", () => {
    const root = resolve(import.meta.dirname, "..");
    const keys = messageKeys(en);
    const missing: string[] = [];
    for (const file of sourceFiles(root)) {
      const source = readFileSync(file, "utf8");
      const patterns = [ /\b(?:uiT|t)\(\s*["']((?:app|auth|account|navigation|profile|theme|common|messages|format|errors|statuses|taskAttribution|misc|blockedAttention|agentViewLabels)\.[^"']+)["']/g, /\b(?:labelKey|titleKey|bodyKey|descriptionKey):\s*["']([^"']+)["']/g, /<UiMessage\s+id=["']([^"']+)["']/g ];
      for (const pattern of patterns) for (const match of source.matchAll(pattern)) {
        if (!keys.has(match[1]) && !(keys.has(`${match[1]}_one`) && keys.has(`${match[1]}_other`))) missing.push(`${relative(root, file)}: ${match[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
