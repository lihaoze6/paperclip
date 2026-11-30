import { t } from ".";

/** Only source-owned labels carry a key; names supplied by users remain verbatim. */
export function localizedLabel<T>(source: { label: T; labelKey?: string }): T;
export function localizedLabel<T>(source: { label?: T; labelKey?: string } | null | undefined): T | undefined;
export function localizedLabel(source: { label?: unknown; labelKey?: string } | null | undefined): unknown {
  return typeof source?.label === "string" && source.labelKey
    ? t(source.labelKey, { defaultValue: source.label })
    : source?.label;
}

/** Explicit metadata distinguishes interface descriptions from user-authored content. */
export function localizedDescription<T>(source: { description: T; descriptionKey?: string }): T;
export function localizedDescription<T>(source: { description?: T; descriptionKey?: string } | null | undefined): T | undefined;
export function localizedDescription(source: { description?: unknown; descriptionKey?: string } | null | undefined): unknown {
  return typeof source?.description === "string" && source.descriptionKey
    ? t(source.descriptionKey, { defaultValue: source.description })
    : source?.description;
}
