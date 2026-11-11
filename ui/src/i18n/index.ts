import i18n, { type InitOptions, type TOptions } from "i18next";
import { initReactI18next, useTranslation as useReactI18nextTranslation } from "react-i18next";
import { useSyncExternalStore } from "react";
import { DEFAULT_LOCALE, i18nextResources, supportedLocales, type SupportedLocale } from "./locales";

export type LanguagePreference = "system" | SupportedLocale;
const STORAGE_KEY = "paperclip.language";
const listeners = new Set<() => void>();

function readPreference(): LanguagePreference {
  try {
    const value = globalThis.localStorage?.getItem(STORAGE_KEY);
    return value === "en" || value === "zh-CN" ? value : "system";
  } catch { return "system"; }
}
export function resolveLanguage(preference: LanguagePreference, languages: readonly string[]): SupportedLocale {
  if (preference !== "system") return preference;
  for (const language of languages) {
    if (/^zh(?:-|$)/i.test(language)) return "zh-CN";
    if (/^en(?:-|$)/i.test(language)) return "en";
  }
  return DEFAULT_LOCALE;
}
let preference = readPreference();
function browserLanguages(): readonly string[] {
  return typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language];
}
const i18nextOptions: InitOptions = {
  resources: i18nextResources,
  lng: resolveLanguage(preference, browserLanguages()),
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: supportedLocales,
  defaultNS: "translation",
  interpolation: { escapeValue: false },
  returnObjects: false,
  initAsync: false,
};
void i18n.use(initReactI18next).init(i18nextOptions).catch((error: unknown) => {
  console.error("Failed to initialize i18next", error);
});
function applyLanguage() {
  const locale = resolveLanguage(preference, browserLanguages());
  void i18n.changeLanguage(locale);
  if (typeof document !== "undefined") document.documentElement.lang = locale;
  listeners.forEach((listener) => listener());
}
applyLanguage();
if (typeof window !== "undefined") {
  window.addEventListener("languagechange", () => { if (preference === "system") applyLanguage(); });
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    preference = readPreference();
    applyLanguage();
  });
}
export function setLanguagePreference(next: LanguagePreference): boolean {
  preference = next;
  applyLanguage();
  try {
    if (next === "system") globalThis.localStorage.removeItem(STORAGE_KEY);
    else globalThis.localStorage.setItem(STORAGE_KEY, next);
    return true;
  } catch { return false; }
}
export function useLanguagePreference() {
  return useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    () => preference,
    () => "system" as LanguagePreference,
  );
}
export function t(key: string, options: TOptions = {}) { return i18n.t(key, options); }
export const useTranslation = useReactI18nextTranslation;
export { i18n };

/** Compatibility for existing English count fragments; Chinese has no plural suffix. */
export function pluralSuffix(count: unknown): string {
  return i18n.t("format.pluralSuffix", { count: count === 1 ? 1 : 2 });
}
