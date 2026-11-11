import type { Resource } from "i18next";
import en from "./locales/en.json";
import zhCN from "./locales/zh-CN.json";
import { assertValidLocaleMessages } from "./locale-validation";

export const DEFAULT_LOCALE = "en" as const;
export const localeMessages = { en, "zh-CN": zhCN };
export type SupportedLocale = keyof typeof localeMessages;
export const supportedLocales = Object.keys(localeMessages) as SupportedLocale[];

for (const messages of Object.values(localeMessages)) assertValidLocaleMessages(messages);
export const i18nextResources: Resource = Object.fromEntries(
  Object.entries(localeMessages).map(([locale, messages]) => [locale, { translation: messages }]),
);
