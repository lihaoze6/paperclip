import { useCallback, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import type en from "./locales/en.json";
import { i18n, useTranslation } from ".";

type LeafKeys<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${LeafKeys<T[K]>}`;
}[keyof T & string];

type MessageKey = LeafKeys<typeof en>;
type MessageValues = Readonly<Record<string, string | number | boolean | null | undefined>>;
type TextValue = string | null | undefined;
type SourceMessage<T> =
  | { value: T; key?: MessageKey; values?: MessageValues }
  | { key: MessageKey; values?: MessageValues };

type TextSetter<T> = Dispatch<SetStateAction<T>> & {
  fromSource: (message: SourceMessage<T>) => void;
};

interface Snapshot<T> {
  value: T;
  key?: MessageKey;
  values?: MessageValues;
}

function equalValues(left?: MessageValues, right?: MessageValues): boolean {
  if (left === right) return true;
  if (!left || !right) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(key => Object.hasOwn(right, key) && Object.is(left[key], right[key]));
}

/** Keep control-flow text verbatim, while source-owned display copy follows the locale. */
export function useLocalizedTextState<T extends TextValue>(initial: T | (() => T)) {
  const { t } = useTranslation();
  const [snapshot, setSnapshot] = useState<Snapshot<T>>(() => ({
    value: typeof initial === "function" ? initial() : initial,
  }));

  const setValue = useCallback<Dispatch<SetStateAction<T>>>((action) => {
    setSnapshot(previous => {
      const value = typeof action === "function" ? action(previous.value) : action;
      if (Object.is(value, previous.value) && (typeof action === "function" || !previous.key)) return previous;
      return { value };
    });
  }, []);

  const fromSource = useCallback((message: SourceMessage<T>) => {
    const value = "value" in message
      ? message.value
      : i18n.getFixedT("en")(message.key, { ...message.values, lng: "en", returnObjects: false, returnDetails: false }) as T;
    const values = message.values ? { ...message.values } : undefined;
    setSnapshot(previous => {
      if (Object.is(previous.value, value) && previous.key === message.key && equalValues(previous.values, values)) return previous;
      return { value, key: message.key, values };
    });
  }, []);

  const setter = useMemo<TextSetter<T>>(() => Object.assign(setValue, { fromSource }), [setValue, fromSource]);
  const display = useCallback(<Value extends T>(value: Value): Value extends string ? string : Value => {
    const text = snapshot.key && typeof value === "string"
      ? t(snapshot.key, { ...snapshot.values, defaultValue: value })
      : value;
    return text as Value extends string ? string : Value;
  }, [snapshot.key, snapshot.values, t]);

  return [snapshot.value, setter, display] as const;
}
