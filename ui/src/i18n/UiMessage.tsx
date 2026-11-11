import type en from "./locales/en.json";
import { useTranslation } from ".";

type MessageKey = `messages.${keyof typeof en.messages}`;

/** A text-only translation for render helpers and class error boundaries. */
export function UiMessage({ id }: { id: MessageKey }) {
  const { t } = useTranslation();
  return <>{t(id)}</>;
}
