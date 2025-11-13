"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "ar"

interface Translation {
  // Game UI
  gameTitle: string
  blockLibrary: string
  dragMe: string
  dropHere: string

  // Level navigation
  level: string
  of: string
  completed: string
  previous: string
  next: string
  reset: string

  // Game stats
  groups: string
  activeBlocks: string
  moves: string
  time: string

  // Instructions
  instructionDrag: string
  instructionHover: string
  instructionGroups: string
  instructionTemplates: string
  movingGroup: string
  dropZone: string
  draggingSingle: string
  outOfMoves: string
  timeUp: string

  // Victory
  levelComplete: string

  // Usage stats
  usageStats: string
  blocks: string
  clickTemplates: string
  unlimitedCopies: string
  numbersShow: string

  // Difficulty levels
  easy: string
  medium: string
  hard: string
  expert: string

  // Level names and descriptions
  levels: {
    [key: number]: {
      name: string
      description: string
      winDescription: string
    }
  }
}

const translations: Record<Language, Translation> = {
  en: {
    gameTitle: "Block Puzzle Game",
    blockLibrary: "Block Library",
    dragMe: "DRAG",
    dropHere: "DROP HERE",

    level: "Level",
    of: "of",
    completed: "completed",
    previous: "Previous",
    next: "Next",
    reset: "Reset",

    groups: "Groups",
    activeBlocks: "Active blocks",
    moves: "Moves",
    time: "Time",

    instructionDrag: "• Drag blocks to combine them into groups",
    instructionHover: "• Hover near block edges to see directional drop zones",
    instructionGroups: "• Groups can be moved together or edge blocks can be detached",
    instructionTemplates: "• Click templates from the sidebar to create new blocks",
    movingGroup: "Moving group of",
    dropZone: "Drop zone:",
    draggingSingle: "Dragging single block... Move near block edges to see drop zones!",
    outOfMoves: "Out of moves! Reset to try again.",
    timeUp: "Time's up! Reset to try again.",

    levelComplete: "LEVEL COMPLETE!",

    usageStats: "Usage Stats:",
    blocks: "blocks",
    clickTemplates: "• Click templates to create blocks",
    unlimitedCopies: "• Unlimited copies available",
    numbersShow: "• Numbers show usage count",

    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
    expert: "Expert",

    levels: {
      1: {
        name: "Getting Started",
        description: "Connect all blocks into a single group",
        winDescription: "Connect all blocks together",
      },
      2: {
        name: "Shape Builder",
        description: "Create exactly 2 groups using template blocks",
        winDescription: "Create exactly 2 groups",
      },
      3: {
        name: "Precision Challenge",
        description: "Connect specific blocks in the right order",
        winDescription: "Connect red blocks together and blue blocks together",
      },
      4: {
        name: "Master Builder",
        description: "Create a complex structure with multiple groups",
        winDescription: "Create at least 3 groups with 4+ blocks each",
      },
      5: {
        name: "Tetris Master",
        description: "Create perfect rectangular formations",
        winDescription: "Create 3 rectangular groups with no gaps",
      },
      6: {
        name: "Ultimate Challenge",
        description: "Master of all block mechanics",
        winDescription: "Create 4 groups, each with at least 5 blocks",
      },
    },
  },
  ar: {
    gameTitle: "لعبة ألغاز المكعبات",
    blockLibrary: "مكتبة المكعبات",
    dragMe: "اسحب",
    dropHere: "ضع هنا",

    level: "المستوى",
    of: "من",
    completed: "مكتمل",
    previous: "السابق",
    next: "التالي",
    reset: "إعادة تعيين",

    groups: "المجموعات",
    activeBlocks: "المكعبات النشطة",
    moves: "الحركات",
    time: "الوقت",

    instructionDrag: "• اسحب المكعبات لدمجها في مجموعات",
    instructionHover: "• مرر بالقرب من حواف المكعبات لرؤية مناطق الإسقاط",
    instructionGroups: "• يمكن نقل المجموعات معًا أو فصل المكعبات الطرفية",
    instructionTemplates: "• انقر على القوالب من الشريط الجانبي لإنشاء مكعبات جديدة",
    movingGroup: "نقل مجموعة من",
    dropZone: "منطقة الإسقاط:",
    draggingSingle: "سحب مكعب واحد... تحرك بالقرب من حواف المكعبات لرؤية مناطق الإسقاط!",
    outOfMoves: "نفدت الحركات! أعد التعيين للمحاولة مرة أخرى.",
    timeUp: "انتهى الوقت! أعد التعيين للمحاولة مرة أخرى.",

    levelComplete: "اكتمل المستوى!",

    usageStats: "إحصائيات الاستخدام:",
    blocks: "مكعبات",
    clickTemplates: "• انقر على القوالب لإنشاء مكعبات",
    unlimitedCopies: "• نسخ غير محدودة متاحة",
    numbersShow: "• الأرقام تظهر عدد الاستخدام",

    easy: "سهل",
    medium: "متوسط",
    hard: "صعب",
    expert: "خبير",

    levels: {
      1: {
        name: "البداية",
        description: "اربط جميع المكعبات في مجموعة واحدة",
        winDescription: "اربط جميع المكعبات معًا",
      },
      2: {
        name: "بناء الأشكال",
        description: "أنشئ مجموعتين بالضبط باستخدام قوالب المكعبات",
        winDescription: "أنشئ مجموعتين بالضبط",
      },
      3: {
        name: "تحدي الدقة",
        description: "اربط مكعبات محددة بالترتيب الصحيح",
        winDescription: "اربط المكعبات الحمراء معًا والمكعبات الزرقاء معًا",
      },
      4: {
        name: "البناء المتقدم",
        description: "أنشئ هيكلاً معقدًا بمجموعات متعددة",
        winDescription: "أنشئ 3 مجموعات على الأقل بـ 4+ مكعبات لكل منها",
      },
      5: {
        name: "خبير التتريس",
        description: "أنشئ تشكيلات مستطيلة مثالية",
        winDescription: "أنشئ 3 مجموعات مستطيلة بدون فجوات",
      },
      6: {
        name: "التحدي النهائي",
        description: "إتقان جميع آليات المكعبات",
        winDescription: "أنشئ 4 مجموعات، كل منها بـ 5 مكعبات على الأقل",
      },
    },
  },
}

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: Translation
  isRTL: boolean
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")

  useEffect(() => {
    // Load saved language from localStorage
    const savedLang = localStorage.getItem("blockgame-language") as Language
    if (savedLang && (savedLang === "en" || savedLang === "ar")) {
      setLanguage(savedLang)
    }
  }, [])

  useEffect(() => {
    // Save language to localStorage
    localStorage.setItem("blockgame-language", language)

    // Update document direction
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr"
    document.documentElement.lang = language
  }, [language])

  const value: I18nContextType = {
    language,
    setLanguage,
    t: translations[language],
    isRTL: language === "ar",
  }

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider")
  }
  return context
}
