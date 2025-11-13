"use client"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/contexts/i18n-context"

export function LanguageSwitcher() {
  const { language, setLanguage } = useI18n()

  return (
    <div className="flex gap-1 border border-border rounded-md overflow-hidden">
      <Button
        variant={language === "en" ? "default" : "ghost"}
        size="sm"
        onClick={() => setLanguage("en")}
        className="rounded-none px-3 py-1 text-xs"
      >
        EN
      </Button>
      <Button
        variant={language === "ar" ? "default" : "ghost"}
        size="sm"
        onClick={() => setLanguage("ar")}
        className="rounded-none px-3 py-1 text-xs"
      >
        العربية
      </Button>
    </div>
  )
}
