import { useState } from "react";
import { setLanguagePreference, useLanguagePreference, useTranslation, type LanguagePreference } from "@/i18n";
import { NativeSelect } from "@/components/ui/select";

export function LanguageSelect() {
  const preference = useLanguagePreference();
  const { t } = useTranslation();
  const [storageError, setStorageError] = useState(false);
  return (
    <div className="space-y-1">
      <label className="block text-sm text-muted-foreground">
        {t("language.label")}
        <NativeSelect
          value={preference}
          onChange={(event) => setStorageError(!setLanguagePreference(event.target.value as LanguagePreference))}
        >
          <option value="system">跟随浏览器 / Browser default</option>
          <option value="zh-CN">简体中文</option>
          <option value="en">English</option>
        </NativeSelect>
      </label>
      {storageError && <p role="status" className="text-sm text-destructive">{t("language.storageError")}</p>}
    </div>
  );
}
