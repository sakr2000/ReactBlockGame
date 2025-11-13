"use client"

import { BlockGame } from "@/components/block-game"
import { useI18n } from "@/contexts/i18n-context"

export default function Home() {
  const { t } = useI18n()

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto p-4">
        <BlockGame />
      </div>
    </main>
  )
}
