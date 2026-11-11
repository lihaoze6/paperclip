import en from "./locales/en.json";

/** Resolve referenced English copy while retaining source-level behavior assertions. */
export function sourceWithEnglishCopy(source: string): string {
  function message(key: string): string | undefined {
    let value: unknown = en;
    for (const part of key.split(".")) value = (value as Record<string, unknown> | undefined)?.[part];
    return typeof value === "string" ? value : undefined;
  }
  source = source.replaceAll("\r\n", "\n");
  const referenced = [...source.matchAll(/\b(?:uiT|t)\(["']([^"']+)["']/g)]
    .flatMap(match => message(match[1]) ?? []);
  return source
    .replace(/([\w-]+)=\{(?:uiT|t)\(["']([^"']+)["']\)\}/g, (original, attribute: string, key: string) => {
      const value = message(key);
      return value === undefined ? original : `${attribute}=${JSON.stringify(value)}`;
    })
    .replace(/\{(?:uiT|t)\(["']([^"']+)["']\)\}/g, (original, key: string) => message(key) ?? original)
    + referenced.map(value => `\n/* Interface copy: ${value.replaceAll("*/", "* /")} */`).join("");
}
