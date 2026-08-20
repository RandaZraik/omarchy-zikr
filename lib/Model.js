.pragma library
.import "../data/Corpus.js" as Corpus

var STATE_SCHEMA_VERSION = 2
var PERSONAL_BACKUP_FORMAT = "omarchy-zikr-personal"
var PERSONAL_BACKUP_VERSION = 1
var PERSONAL_LIMITS = {
  entries: 200, id: 72, arabic: 2000, title: 120,
  translation: 2000, notes: 500, repeatMinimum: 1, repeatMaximum: 1000,
  createdAt: 40
}
var PERSONAL_TEXT_FIELDS = [
  { name: "arabic", limit: "arabic", required: true,
    emptyError: "personalTextRequired", lengthError: "personalTextTooLong" },
  { name: "title", limit: "title", lengthError: "personalTitleTooLong" },
  { name: "translation", limit: "translation", lengthError: "personalTranslationTooLong" },
  { name: "notes", limit: "notes", lengthError: "personalNotesTooLong" }
]
var PERSONAL_VIEW_DEFINITIONS = [
  { value: "Favorites", key: "favorites", prefix: "★ " },
  { value: "Personal", key: "personal" }
]
var ALL_VIEW_DEFINITION = { value: "All", key: "allEntries" }
var LIBRARY_SOURCE_DEFINITIONS = [
  { value: "Source:hisn", key: "hisnSource" },
  { value: "Source:quran", key: "quranic" },
  { value: "Source:sunnah", key: "prophetic" }
]
var READER_COLLECTION_DEFINITIONS = [
  { value: "Automatic", key: "automaticByTime" },
  ALL_VIEW_DEFINITION,
  { value: "Morning", key: "morning", libraryId: "morning" },
  { value: "Evening", key: "evening", libraryId: "evening" },
  { value: "After prayer", key: "afterPrayer" },
  { value: "Sleep", key: "sleep", libraryId: "sleep" },
  { value: "Quranic", key: "quranic", libraryId: "quranic" },
  { value: "Prophetic", key: "prophetic", libraryId: "prophetic" }
]
var COLLECTION_DEFINITIONS = PERSONAL_VIEW_DEFINITIONS.concat(READER_COLLECTION_DEFINITIONS)
var PERSONAL_CATEGORY_DEFINITIONS = [
  { value: "General", key: "general" },
  { value: "Morning", key: "morning" },
  { value: "Evening", key: "evening" },
  { value: "After prayer", key: "afterPrayer" },
  { value: "Sleep", key: "sleep" }
]
var PERSONAL_CATEGORIES = PERSONAL_CATEGORY_DEFINITIONS.map(function(definition) {
  return definition.value
})
var ENTRIES = Corpus.CORPUS.entries
var TOPICS = Corpus.CORPUS.topics || []
var ENTRY_TOPICS = Corpus.CORPUS.entryTopics || {}
var ENTRY_BY_ID = {}
var TOPIC_BY_ID = {}
var SEARCH_TEXT_BY_ID = {}

ENTRIES.forEach(function(entry) {
  ENTRY_BY_ID[entry.id] = entry
})
TOPICS.forEach(function(topic) {
  TOPIC_BY_ID[topic.id] = topic
})

var UI = {
  en: {
    reader: "Read", library: "Library", settings: "Settings", search: "Search all %1 entries",
    previous: "Previous", next: "Next", favorite: "Favorite", unfavorite: "Remove favorite",
    copy: "Copy", copied: "Copied", details: "Source details",
    source: "Source", virtue: "Virtue",
    tapToCount: "Tap to count",
    automaticByTime: "Automatic by time", mine: "Mine",
    general: "General", morning: "Morning adhkar", evening: "Evening adhkar",
    afterPrayer: "After-prayer adhkar", sleep: "Sleep adhkar", quranic: "Quranic supplications",
    prophetic: "Additional Sunnah supplications", hisnSource: "Hisn al-Muslim",
    sources: "Sources", topics: "Topics",
    favorites: "Favorites", allEntries: "All adhkar and du'a", personal: "My adhkar",
    noResults: "No matching entries", noFavorites: "No favorites yet",
    noPersonal: "No personal entries yet",
    resume: "Resume", pause: "Pause",
    apply: "Apply", reset: "Reset", generalSettings: "General", displaySettings: "Top bar",
    rotationSettings: "Rotation", readerSettings: "Zikr panel", appearanceSettings: "Appearance",
    interfaceLanguage: "Language", numeralsSetting: "Number format",
    barCollection: "Collection", orderSetting: "Order", barFormatSetting: "Content",
    barWidthSetting: "Maximum length", contextSetting: "Show category",
    advanceSetting: "Change interval", pauseOpenSetting: "Pause while open",
    counterSetting: "Show repetition count", translationSetting: "Show translation",
    transliterationSetting: "Show transliteration", sourceSetting: "Expand source details",
    panelPositionSetting: "Panel position", textSizeSetting: "Text size",
    interfaceFontSetting: "Bar and interface font", arabicFontSetting: "Arabic reader font",
    interfaceLanguageDescription: "Changes the plugin labels and settings; zikr text remains Arabic.",
    numeralsDescription: "Match the selected language or always use 0–9.",
    barFormatDescription: "Choose what appears for each zikr in the top bar.",
    barWidthDescription: "Shorten long text after this many characters.",
    contextDescription: "Add the category, such as Morning adhkar, before the text.",
    counterDescription: "Show progress such as 2/3 when a zikr repeats.",
    collectionDescription: "Select which collection appears in the top bar.",
    orderDescription: "Show entries sequentially or in random order.",
    advanceDescription: "Choose how long each zikr remains in the bar.",
    pauseOpenDescription: "Keep the current zikr still while you read the panel.",
    translationDescription: "Show the English meaning below Arabic when the plugin uses English.",
    transliterationDescription: "Show Arabic pronunciation in Latin letters when available.",
    sourceDescription: "Expand source and virtue information when the reader opens.",
    textSizeDescription: "Change the size of the main Arabic zikr text.",
    panelPositionDescription: "Open below the bar widget or in the center of the screen.",
    interfaceFontDescription: "Leave empty to follow the Omarchy interface font.",
    arabicFontDescription: "Leave empty to use Noto Naskh Arabic.",
    fontPlaceholder: "Leave empty to use the default font",
    autoChoice: "System default", englishChoice: "English", arabicChoice: "Arabic",
    nativeChoice: "Native digits", latinChoice: "Latin digits (0–9)", sequentialChoice: "Sequential",
    shuffleChoice: "Random", arabicTextChoice: "Arabic text", translationChoice: "English translation",
    bothChoice: "Arabic + English", chapterChoice: "Category", compactChoice: "Compact",
    manualChoice: "Manual", minuteChoice: "1 minute", minutes2Choice: "2 minutes", minutes5Choice: "5 minutes",
    minutes15Choice: "15 minutes", minutes30Choice: "30 minutes", hourChoice: "1 hour",
    anchoredChoice: "Anchored to bar", centeredChoice: "Centered", smallChoice: "Small",
    mediumChoice: "Medium", largeChoice: "Large",
    addPersonal: "Add personal zikr", editPersonal: "Edit personal zikr",
    deletePersonal: "Delete", deletePersonalPrompt: "Delete this personal zikr?",
    personalText: "Zikr text", personalTitle: "Title",
    personalTranslation: "English translation (optional)",
    personalNotes: "Notes or source (optional)", personalCategory: "Time or category",
    personalRepeat: "Repetitions", includeRotation: "Include in scheduled bar rotation",
    save: "Save", cancel: "Cancel", notes: "Notes", personalBadge: "Personal",
    exportPersonal: "Copy backup", importPersonal: "Import backup",
    backupCopied: "Personal entries copied", backupImported: "Personal entries imported",
    invalidBackup: "Clipboard does not contain a valid Zikr backup",
    personalLimit: "The personal library is full",
    personalTextRequired: "Enter the zikr text",
    personalTextTooLong: "Zikr text is too long",
    personalTitleTooLong: "Title is too long",
    personalTranslationTooLong: "Translation is too long",
    personalNotesTooLong: "Notes are too long",
    personalRepeatInvalid: "Repetitions must be between 1 and 1000"
  },
  ar: {
    reader: "الذكر", library: "المكتبة", settings: "الإعدادات", search: "ابحث في %1 ذكرًا ودعاءً",
    previous: "السابق", next: "التالي", favorite: "إضافة للمفضلة", unfavorite: "إزالة من المفضلة",
    copy: "نسخ", copied: "نُسخ", details: "المصدر والتخريج",
    source: "المصدر", virtue: "الفضل",
    tapToCount: "اضغط للعدّ",
    automaticByTime: "تلقائي حسب الوقت", mine: "خاص بي",
    general: "عام", morning: "أذكار الصباح", evening: "أذكار المساء",
    afterPrayer: "أذكار بعد الصلاة", sleep: "أذكار النوم", quranic: "الأدعية القرآنية",
    prophetic: "أدعية إضافية من السنة", hisnSource: "حصن المسلم",
    sources: "المصادر", topics: "الموضوعات",
    favorites: "المفضلة", allEntries: "كل الأذكار والأدعية", personal: "أذكاري الشخصية",
    noResults: "لا توجد نتائج", noFavorites: "لا توجد مفضلة بعد",
    noPersonal: "لا توجد أذكار شخصية بعد",
    resume: "متابعة", pause: "إيقاف",
    apply: "تطبيق", reset: "استعادة الافتراضي", generalSettings: "عام", displaySettings: "الشريط العلوي",
    rotationSettings: "التنقّل بين الأذكار", readerSettings: "نافذة الذكر", appearanceSettings: "المظهر",
    interfaceLanguage: "اللغة", numeralsSetting: "شكل الأرقام",
    barCollection: "مجموعة الأذكار", orderSetting: "الترتيب", barFormatSetting: "المحتوى",
    barWidthSetting: "الحد الأقصى للطول", contextSetting: "إظهار التصنيف",
    advanceSetting: "مدة العرض", pauseOpenSetting: "الإيقاف عند فتح النافذة",
    counterSetting: "إظهار عدّاد التكرار", translationSetting: "إظهار الترجمة",
    transliterationSetting: "إظهار النطق اللاتيني", sourceSetting: "فتح تفاصيل المصدر",
    panelPositionSetting: "موضع النافذة", textSizeSetting: "حجم النص",
    interfaceFontSetting: "خط الشريط والواجهة", arabicFontSetting: "خط النص العربي في القارئ",
    interfaceLanguageDescription: "تغيّر لغة الأزرار والإعدادات، ويبقى نص الذكر بالعربية.",
    numeralsDescription: "استخدم أرقامًا تناسب اللغة المختارة أو الأرقام 0–9 دائمًا.",
    barFormatDescription: "اختر ما يظهر لكل ذكر في الشريط العلوي.",
    barWidthDescription: "يُختصر النص الطويل بعد هذا العدد من المحارف.",
    contextDescription: "أضف التصنيف قبل النص، مثل أذكار الصباح.",
    counterDescription: "أظهر التقدّم مثل ٢/٣ عندما يتكرر الذكر.",
    collectionDescription: "اختر مجموعة الأذكار التي تظهر في الشريط العلوي.",
    orderDescription: "اعرض الأذكار بالتسلسل أو بترتيب عشوائي.",
    advanceDescription: "اختر مدة بقاء كل ذكر في الشريط.",
    pauseOpenDescription: "ثبّت الذكر الحالي أثناء قراءة النافذة.",
    translationDescription: "أظهر المعنى الإنجليزي تحت النص عند استخدام الإضافة بالإنجليزية.",
    transliterationDescription: "أظهر نطق العربية بالحروف اللاتينية عند توفره.",
    sourceDescription: "افتح معلومات المصدر والفضل عند فتح نافذة القراءة.",
    textSizeDescription: "غيّر حجم نص الذكر العربي الرئيسي.",
    panelPositionDescription: "افتح النافذة تحت الإضافة أو في وسط الشاشة.",
    interfaceFontDescription: "اتركه فارغًا لاستخدام خط واجهة أوماركي.",
    arabicFontDescription: "اتركه فارغًا لاستخدام خط Noto Naskh Arabic.",
    fontPlaceholder: "اتركه فارغًا لاستخدام الخط الافتراضي",
    autoChoice: "افتراضي النظام", englishChoice: "الإنجليزية", arabicChoice: "العربية",
    nativeChoice: "الأرقام المحلية", latinChoice: "الأرقام اللاتينية (0–9)", sequentialChoice: "بالتسلسل",
    shuffleChoice: "عشوائي", arabicTextChoice: "النص العربي", translationChoice: "الترجمة الإنجليزية",
    bothChoice: "العربية والإنجليزية", chapterChoice: "التصنيف", compactChoice: "مختصر",
    manualChoice: "يدوي", minuteChoice: "دقيقة واحدة", minutes2Choice: "دقيقتان", minutes5Choice: "٥ دقائق",
    minutes15Choice: "١٥ دقيقة", minutes30Choice: "٣٠ دقيقة", hourChoice: "ساعة واحدة",
    anchoredChoice: "مرتبط بالشريط", centeredChoice: "وسط الشاشة", smallChoice: "صغير",
    mediumChoice: "متوسط", largeChoice: "كبير",
    addPersonal: "إضافة ذكر شخصي", editPersonal: "تعديل الذكر الشخصي",
    deletePersonal: "حذف", deletePersonalPrompt: "حذف هذا الذكر الشخصي؟",
    personalText: "نص الذكر", personalTitle: "العنوان",
    personalTranslation: "الترجمة الإنجليزية (اختياري)",
    personalNotes: "ملاحظات أو مصدر (اختياري)", personalCategory: "الوقت أو التصنيف",
    personalRepeat: "عدد التكرار", includeRotation: "إدراجه في التناوب المجدول للشريط",
    save: "حفظ", cancel: "إلغاء", notes: "ملاحظات", personalBadge: "شخصي",
    exportPersonal: "نسخ نسخة احتياطية", importPersonal: "استيراد نسخة احتياطية",
    backupCopied: "نُسخت الأذكار الشخصية", backupImported: "استُوردت الأذكار الشخصية",
    invalidBackup: "لا تحتوي الحافظة على نسخة احتياطية صالحة",
    personalLimit: "مكتبة الأذكار الشخصية ممتلئة",
    personalTextRequired: "أدخل نص الذكر",
    personalTextTooLong: "نص الذكر طويل جدًا",
    personalTitleTooLong: "العنوان طويل جدًا",
    personalTranslationTooLong: "الترجمة طويلة جدًا",
    personalNotesTooLong: "الملاحظات طويلة جدًا",
    personalRepeatInvalid: "يجب أن يكون عدد التكرار بين ١ و١٠٠٠"
  }
}

var ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"
var PERSONAL_CATEGORY_KEYS = {}
PERSONAL_CATEGORY_DEFINITIONS.forEach(function(definition) {
  PERSONAL_CATEGORY_KEYS[definition.value] = definition.key
})
var LANGUAGE_CHOICES = ["Auto", "English", "العربية"]
var NUMERAL_CHOICES = ["Native", "Latin"]
var ORDER_CHOICES = ["Sequential", "Shuffle"]
var BAR_FORMAT_CHOICES = ["Arabic", "Translation", "Both", "Chapter", "Compact"]
var INTERVAL_CHOICES = ["Manual", "1 minute", "2 minutes", "5 minutes", "15 minutes", "30 minutes", "1 hour"]
var PANEL_POSITION_CHOICES = ["Anchored", "Centered"]
var TEXT_SIZE_CHOICES = ["Small", "Medium", "Large"]
var SETTINGS_DEFAULTS = {
  language: "العربية", numerals: "Native", collection: "Automatic", order: "Shuffle",
  barFormat: "Arabic", maxCharacters: 72, showContext: true, interval: "2 minutes",
  pauseWhileOpen: true, showCounter: true, showTranslation: true,
  showTransliteration: false, showSource: false, panelPosition: "Anchored",
  textSize: "Medium", fontFamily: "", arabicFontFamily: ""
}

function asString(value) {
  return value === undefined || value === null ? "" : String(value)
}

function booleanValue(value, fallback) {
  if (value === true || value === "true") return true
  if (value === false || value === "false") return false
  return fallback === true
}

function normalizedChoice(value, choices, fallback) {
  var text = asString(value)
  return choices.indexOf(text) >= 0 ? text : fallback
}

function normalizeLanguage(value, localeName) {
  var selected = normalizedChoice(value, LANGUAGE_CHOICES, SETTINGS_DEFAULTS.language)
  if (selected === "العربية") return "ar"
  if (selected === "English") return "en"
  return asString(localeName).toLowerCase().indexOf("ar") === 0 ? "ar" : "en"
}

function normalizeNumerals(value) {
  return normalizedChoice(value, NUMERAL_CHOICES, SETTINGS_DEFAULTS.numerals)
}

function normalizeCollection(value) {
  var selected = asString(value)
  if (selected === "Full rotation" || selected === "General") selected = "All"
  return normalizedChoice(selected, COLLECTION_DEFINITIONS.map(function(definition) {
    return definition.value
  }), SETTINGS_DEFAULTS.collection)
}

function definitionOption(definition, language) {
  return {
    value: definition.value,
    label: (definition.prefix || "") + text(definition.key, language)
  }
}

function personalViewOptions(language) {
  var result = [{ type: "section", label: text("mine", language) }]
  PERSONAL_VIEW_DEFINITIONS.forEach(function(definition) {
    result.push(definitionOption(definition, language))
  })
  result.push({ type: "separator" })
  return result
}

function collectionSettingOptions(language) {
  return personalViewOptions(language).concat(READER_COLLECTION_DEFINITIONS.map(function(definition) {
    return definitionOption(definition, language)
  }))
}

function settingsDefaults() {
  return SETTINGS_DEFAULTS
}

function settingOptions(values, labels, language) {
  return values.map(function(value, index) {
    return { value: value, label: text(labels[index], language) }
  })
}

function settingsFields(language) {
  var lang = language === "ar" ? "ar" : "en"
  var barFormats = lang === "en" ? BAR_FORMAT_CHOICES : ["Arabic", "Chapter", "Compact"]
  var barFormatLabels = lang === "en"
    ? ["arabicTextChoice", "translationChoice", "bothChoice", "chapterChoice", "compactChoice"]
    : ["arabicTextChoice", "chapterChoice", "compactChoice"]
  var fields = [
    { group: text("generalSettings", lang), key: "language", type: "enum",
      label: text("interfaceLanguage", lang), options: settingOptions(
        LANGUAGE_CHOICES, ["autoChoice", "englishChoice", "arabicChoice"], lang),
      description: text("interfaceLanguageDescription", lang) },
    { group: text("generalSettings", lang), key: "numerals", type: "enum",
      label: text("numeralsSetting", lang), options: settingOptions(
        NUMERAL_CHOICES, ["nativeChoice", "latinChoice"], lang),
      description: text("numeralsDescription", lang) },
    { group: text("displaySettings", lang), key: "barFormat", type: "enum",
      label: text("barFormatSetting", lang), options: settingOptions(
        barFormats, barFormatLabels, lang),
      description: text("barFormatDescription", lang) },
    { group: text("displaySettings", lang), key: "maxCharacters", type: "integer",
      label: text("barWidthSetting", lang), minimum: 12, maximum: 160, step: 2,
      description: text("barWidthDescription", lang) },
    { group: text("displaySettings", lang), key: "showContext", type: "boolean",
      label: text("contextSetting", lang), description: text("contextDescription", lang) },
    { group: text("displaySettings", lang), key: "showCounter", type: "boolean",
      label: text("counterSetting", lang), description: text("counterDescription", lang) },

    { group: text("rotationSettings", lang), key: "collection", type: "enum",
      label: text("barCollection", lang), options: collectionSettingOptions(lang),
      description: text("collectionDescription", lang) },
    { group: text("rotationSettings", lang), key: "order", type: "enum",
      label: text("orderSetting", lang), options: settingOptions(
        ORDER_CHOICES, ["sequentialChoice", "shuffleChoice"], lang),
      description: text("orderDescription", lang) },
    { group: text("rotationSettings", lang), key: "interval", type: "enum",
      label: text("advanceSetting", lang), options: settingOptions(
        INTERVAL_CHOICES,
        ["manualChoice", "minuteChoice", "minutes2Choice", "minutes5Choice", "minutes15Choice", "minutes30Choice", "hourChoice"], lang),
      description: text("advanceDescription", lang) },
    { group: text("rotationSettings", lang), key: "pauseWhileOpen", type: "boolean",
      label: text("pauseOpenSetting", lang), description: text("pauseOpenDescription", lang) },

    { group: text("readerSettings", lang), key: "showTranslation", type: "boolean",
      label: text("translationSetting", lang), description: text("translationDescription", lang) },
    { group: text("readerSettings", lang), key: "showTransliteration", type: "boolean",
      label: text("transliterationSetting", lang), description: text("transliterationDescription", lang) },
    { group: text("readerSettings", lang), key: "showSource", type: "boolean",
      label: text("sourceSetting", lang), description: text("sourceDescription", lang) },
    { group: text("readerSettings", lang), key: "textSize", type: "enum",
      label: text("textSizeSetting", lang), options: settingOptions(
        TEXT_SIZE_CHOICES, ["smallChoice", "mediumChoice", "largeChoice"], lang),
      description: text("textSizeDescription", lang) },

    { group: text("appearanceSettings", lang), key: "panelPosition", type: "enum",
      label: text("panelPositionSetting", lang), options: settingOptions(
        PANEL_POSITION_CHOICES, ["anchoredChoice", "centeredChoice"], lang),
      description: text("panelPositionDescription", lang) },
    { group: text("appearanceSettings", lang), key: "fontFamily", type: "string",
      label: text("interfaceFontSetting", lang), placeholder: text("fontPlaceholder", lang),
      description: text("interfaceFontDescription", lang) },
    { group: text("appearanceSettings", lang), key: "arabicFontFamily", type: "string",
      label: text("arabicFontSetting", lang), placeholder: text("fontPlaceholder", lang),
      description: text("arabicFontDescription", lang) }
  ]
  return fields.filter(function(field) {
    return lang === "en" || (field.key !== "showTranslation" && field.key !== "showTransliteration")
  })
}

function normalizeOrder(value) {
  return normalizedChoice(value, ORDER_CHOICES, SETTINGS_DEFAULTS.order)
}

function normalizeBarFormat(value) {
  return normalizedChoice(value, BAR_FORMAT_CHOICES, SETTINGS_DEFAULTS.barFormat)
}

function normalizePanelPosition(value) {
  return normalizedChoice(value, PANEL_POSITION_CHOICES, SETTINGS_DEFAULTS.panelPosition)
}

function normalizeTextSize(value) {
  return normalizedChoice(value, TEXT_SIZE_CHOICES, SETTINGS_DEFAULTS.textSize)
}

function normalizeInterval(value) {
  return normalizedChoice(value, INTERVAL_CHOICES, SETTINGS_DEFAULTS.interval)
}

function intervalMilliseconds(value) {
  var normalized = normalizeInterval(value)
  if (normalized === "1 minute") return 60000
  if (normalized === "2 minutes") return 120000
  if (normalized === "5 minutes") return 300000
  if (normalized === "15 minutes") return 900000
  if (normalized === "30 minutes") return 1800000
  if (normalized === "1 hour") return 3600000
  return 0
}

function clampInteger(value, minimum, maximum, fallback) {
  var number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(minimum, Math.min(maximum, Math.round(number)))
}

function text(key, language) {
  var table = UI[language] || UI.en
  return table[key] || UI.en[key] || key
}

function searchPlaceholder(language, numerals, count) {
  var total = clampInteger(count, 0, ENTRIES.length + PERSONAL_LIMITS.entries, ENTRIES.length)
  return text("search", language).replace("%1", localizeNumber(total, language, numerals))
}

function localizeNumber(value, language, numerals) {
  var result = String(value)
  if (language !== "ar" || normalizeNumerals(numerals) === "Latin") return result
  return result.replace(/[0-9]/g, function(digit) { return ARABIC_DIGITS[Number(digit)] })
}

function progressText(current, total, language, numerals) {
  var result = localizeNumber(current, language, numerals) + "/"
    + localizeNumber(total, language, numerals)
  return language === "ar" ? "\u2066" + result + "\u2069" : result
}

function oneLine(value) {
  return asString(value).replace(/\s+/g, " ").trim()
}

function topicDefinitions(entry) {
  if (!entry) return []
  var topicIds = ENTRY_TOPICS[entry.id]
  if (!Array.isArray(topicIds)) return []
  return topicIds.map(function(id) { return TOPIC_BY_ID[id] }).filter(function(topic) {
    return topic !== undefined
  })
}

function categoryText(entry, language) {
  if (!entry) return ""
  var topics = topicDefinitions(entry)
  if (topics.length > 0) return language === "en" ? topics[0].en : topics[0].ar
  if (entry.id.indexOf("quran-") === 0) return text("quranic", language)
  if (entry.id.indexOf("prophetic-") === 0) return text("prophetic", language)
  return language === "en" && entry.chapterEn ? entry.chapterEn : entry.chapterAr
}

function barCategoryText(entry, language) {
  if (!entry || !entry.personal) return categoryText(entry, language)
  var categoryKey = PERSONAL_CATEGORY_KEYS[entry.personalCategory] || "general"
  return entry.personalTitle || text(categoryKey, language)
}

function contextLabel(entry, language) {
  if (!entry) return ""
  var value = barCategoryText(entry, language)
  return oneLine(value).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/ـ/g, "")
}

function characterClusters(value) {
  var result = []
  Array.from(value).forEach(function(character) {
    if (/^[\u0300-\u036F\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]$/.test(character)
        && result.length > 0) {
      result[result.length - 1] += character
    } else {
      result.push(character)
    }
  })
  return result
}

function truncateClusterArray(clusters, maximum) {
  if (clusters.length <= maximum) return clusters.join("")
  if (maximum === 1) return "…"
  return clusters.slice(0, Math.max(1, maximum - 1)).join("").replace(/\s+$/, "") + "…"
}

function barContent(entry, format, language) {
  if (!entry) return language === "ar" ? "لا توجد أذكار" : "No entries"
  var selected = normalizeBarFormat(format)
  if (selected === "Translation" && language === "en") return entry.translation || entry.arabic
  if (selected === "Both" && language === "en")
    return entry.translation ? entry.arabic + "  ·  " + entry.translation : entry.arabic
  if (selected === "Chapter") return barCategoryText(entry, language)
  if (selected === "Compact") return language === "ar" ? "ذِكر" : "Zikr"
  return entry.arabic
}

function composeBarText(content, context, counter, limit) {
  var maximum = clampInteger(limit, 12, 160, 72)
  var suffix = counter === "" ? "" : "  " + oneLine(counter)
  var bodyLimit = Math.max(1, maximum - characterClusters(suffix).length)
  var bodyClusters = characterClusters(oneLine(content))
  var contextText = oneLine(context)
  if (contextText !== "") {
    var prefixClusters = characterClusters(contextText + "  │  ")
    var minimumContent = Math.min(16, bodyClusters.length)
    if (prefixClusters.length + minimumContent <= bodyLimit)
      bodyClusters = prefixClusters.concat(bodyClusters)
  }
  return truncateClusterArray(bodyClusters, bodyLimit) + suffix
}

function containsArabic(value) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(asString(value))
}

function boundedText(value, maximumLength) {
  return asString(value).trim().slice(0, maximumLength)
}

function normalizePersonalCategory(value) {
  return normalizedChoice(value, PERSONAL_CATEGORIES, "General")
}

function personalCategoryOptions(language) {
  return PERSONAL_CATEGORY_DEFINITIONS.map(function(definition) {
    return { value: definition.value, label: text(definition.key, language) }
  })
}

function normalizePersonalEntry(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  var rawId = asString(value.id).trim()
  if (rawId.length > PERSONAL_LIMITS.id) return null
  var id = boundedText(rawId, PERSONAL_LIMITS.id)
  var fields = {}
  PERSONAL_TEXT_FIELDS.forEach(function(field) {
    fields[field.name] = boundedText(value[field.name], PERSONAL_LIMITS[field.limit])
  })
  if (!/^personal-[a-z0-9][a-z0-9-]*$/.test(id) || fields.arabic === "") return null
  return {
    id: id,
    arabic: fields.arabic,
    title: fields.title,
    translation: fields.translation,
    notes: fields.notes,
    repeatCount: clampInteger(value.repeatCount,
      PERSONAL_LIMITS.repeatMinimum, PERSONAL_LIMITS.repeatMaximum, 1),
    category: normalizePersonalCategory(value.category),
    includeInRotation: value.includeInRotation === true,
    createdAt: boundedText(value.createdAt, PERSONAL_LIMITS.createdAt)
  }
}

function normalizePersonalEntries(values) {
  if (!Array.isArray(values)) return []
  var result = []
  var seen = {}
  for (var index = 0; index < values.length && result.length < PERSONAL_LIMITS.entries; index++) {
    var entry = normalizePersonalEntry(values[index])
    if (entry && !seen[entry.id]) {
      seen[entry.id] = true
      result.push(entry)
    }
  }
  return result
}

function personalRuntimeEntry(value) {
  var title = value.title || ""
  var categoryKey = PERSONAL_CATEGORY_KEYS[value.category] || "general"
  var categoryAr = text(categoryKey, "ar")
  var categoryEn = text(categoryKey, "en")
  return {
    id: value.id,
    personal: true,
    personalTitle: title,
    personalCategory: value.category,
    personalNotes: value.notes,
    includeInRotation: value.includeInRotation,
    chapterId: 0,
    chapterAr: title ? title + " · " + UI.ar.personalBadge : UI.ar.personalBadge + " · " + categoryAr,
    chapterEn: title ? title + " · " + UI.en.personalBadge : UI.en.personalBadge + " · " + categoryEn,
    collection: "personal",
    collectionEn: UI.en.personal,
    collectionAr: UI.ar.personal,
    arabic: value.arabic,
    translation: value.translation,
    transliteration: "",
    repeatCount: value.repeatCount,
    timeOfDay: value.category,
    sourceAr: value.notes,
    sourceEn: value.notes,
    gradeAr: UI.ar.personalBadge,
    virtueAr: "",
    virtueEn: "",
    rotationEligible: value.includeInRotation === true
  }
}

function personalEntriesForState(state) {
  var values = state && Array.isArray(state.personalEntries) ? state.personalEntries : []
  return values.map(personalRuntimeEntry)
}

function entryById(id, state) {
  var key = asString(id)
  if (ENTRY_BY_ID[key]) return ENTRY_BY_ID[key]
  var personal = state && Array.isArray(state.personalEntries) ? state.personalEntries : []
  for (var index = 0; index < personal.length; index++)
    if (personal[index].id === key) return personalRuntimeEntry(personal[index])
  return null
}

function validEntryId(id, state) {
  return entryById(id, state) !== null
}

function uniqueValidIds(values, state) {
  if (!Array.isArray(values)) return []
  var result = []
  var seen = {}
  for (var index = 0; index < values.length; index++) {
    var id = asString(values[index])
    if (!seen[id] && validEntryId(id, state)) {
      seen[id] = true
      result.push(id)
    }
  }
  return result
}

function dateKey(date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  return value.getFullYear() + "-" + String(value.getMonth() + 1).padStart(2, "0")
    + "-" + String(value.getDate()).padStart(2, "0")
}

function defaultState(date) {
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    dayKey: dateKey(date),
    currentId: "",
    personalEntries: [],
    favorites: [],
    counts: {},
    history: [],
    queue: [],
    shuffleSeed: 0x6d2b79f5,
    paused: false
  }
}

function normalizeState(value, date) {
  var fallback = defaultState(date)
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback

  var result = defaultState(date)
  result.personalEntries = normalizePersonalEntries(value.personalEntries)
  result.currentId = validEntryId(value.currentId, result) ? String(value.currentId) : ""
  result.favorites = uniqueValidIds(value.favorites, result)
  result.history = Array.isArray(value.history)
    ? value.history.map(asString).filter(function(id) { return validEntryId(id, result) }).slice(-60) : []
  result.queue = uniqueValidIds(value.queue, result)
  var seed = Number(value.shuffleSeed)
  result.shuffleSeed = Number.isSafeInteger(seed) && seed >= 0 ? seed >>> 0 : fallback.shuffleSeed
  result.paused = value.paused === true

  if (value.dayKey === result.dayKey && result.currentId !== "") {
    var rawCounts = value.counts && typeof value.counts === "object" && !Array.isArray(value.counts)
      ? value.counts : {}
    var entry = entryById(result.currentId, result)
    var count = clampInteger(rawCounts[result.currentId], 0, entry.repeatCount, 0)
    if (count > 0) result.counts[result.currentId] = count
  }
  return result
}

function automaticPeriod(date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  var hour = value.getHours()
  if (hour >= 5 && hour < 10) return "Morning"
  if (hour >= 16 && hour < 21) return "Evening"
  return "General"
}

function entriesForCollection(collection, date, state) {
  var selected = normalizeCollection(collection)
  if (selected === "Automatic") selected = automaticPeriod(date)
  var personal = personalEntriesForState(state)
  if (selected === "All") return ENTRIES.concat(personal.filter(function(entry) {
    return entry.includeInRotation
  }))
  if (selected === "Personal") return personal
  var favoriteMap = null
  if (selected === "Favorites") {
    favoriteMap = {}
    var favoriteIds = uniqueValidIds(state && state.favorites, state)
    for (var favoriteIndex = 0; favoriteIndex < favoriteIds.length; favoriteIndex++)
      favoriteMap[favoriteIds[favoriteIndex]] = true
  }

  return ENTRIES.concat(personal).filter(function(entry) {
    if (selected === "Favorites") return favoriteMap[entry.id] === true
    if (entry.personal)
      return entry.includeInRotation && entry.personalCategory === selected
    if (selected === "Morning") return entry.chapterId === 29
    if (selected === "Evening") return entry.chapterId === 30
    if (selected === "After prayer") return entry.chapterId === 27
    if (selected === "Sleep") return entry.chapterId >= 31 && entry.chapterId <= 36
    if (selected === "Quranic") return entry.collection === "quranic"
    if (selected === "Prophetic") return entry.collection === "prophetic"
    return entry.rotationEligible === true && entry.timeOfDay === "any"
  })
}

function currentEntry(state, collection, date) {
  var selected = entryById(state && state.currentId, state)
  if (selected) return selected
  var pool = entriesForCollection(collection, date, state)
  if (pool.length === 0) return null
  return pool[0]
}

function xorshift(seed) {
  var value = (Number(seed) || 0x6d2b79f5) >>> 0
  value ^= value << 13
  value ^= value >>> 17
  value ^= value << 5
  return value >>> 0
}

function shuffledIds(entries, currentId, seed) {
  var ids = entries.map(function(entry) { return entry.id }).filter(function(id) {
    return id !== currentId
  })
  var nextSeed = seed >>> 0
  for (var index = ids.length - 1; index > 0; index--) {
    nextSeed = xorshift(nextSeed)
    var other = nextSeed % (index + 1)
    var temporary = ids[index]
    ids[index] = ids[other]
    ids[other] = temporary
  }
  return { ids: ids, seed: nextSeed }
}

function navigationIsNoOp(state, pool, date) {
  if (!state || state.dayKey !== dateKey(date)) return false
  if (pool.length === 0) return state.currentId === ""
  return pool.length === 1 && state.currentId === pool[0].id
}

function startEntryFresh(state) {
  if (!state) return state
  state.counts = {}
  return state
}

function stateForCurrentDay(state, date) {
  if (!state || state.schemaVersion !== STATE_SCHEMA_VERSION
      || !Array.isArray(state.personalEntries) || state.dayKey !== dateKey(date))
    return normalizeState(state, date)
  return state
}

function copyNavigationState(state) {
  return Object.assign({}, state, {
    history: state.history.slice(),
    queue: state.queue.slice()
  })
}

function ensureCurrentInPool(next, pool, order) {
  if (pool.length === 0) {
    next.currentId = ""
    next.queue = []
    return next
  }
  if (!pool.some(function(entry) { return entry.id === next.currentId })) {
    next.currentId = pool[0].id
    next.history = []
    next.queue = []
    startEntryFresh(next)
  }
  var validPool = {}
  pool.forEach(function(entry) { validPool[entry.id] = true })
  next.queue = next.queue.filter(function(id) { return validPool[id] && id !== next.currentId })
  if (normalizeOrder(order) === "Sequential") next.queue = []
  return next
}

function ensureCurrent(state, collection, order, date) {
  var current = stateForCurrentDay(state, date)
  var pool = entriesForCollection(collection, date, current)
  return ensureCurrentInPool(copyNavigationState(current), pool, order)
}

function nextEntryState(state, collection, order, date) {
  var current = stateForCurrentDay(state, date)
  var originalId = validEntryId(current.currentId, current) ? String(current.currentId) : ""
  var pool = entriesForCollection(collection, date, current)
  if (current === state && navigationIsNoOp(state, pool, date)) return state
  var wasInPool = pool.some(function(entry) { return entry.id === originalId })
  var next = ensureCurrentInPool(copyNavigationState(current), pool, order)
  if (pool.length === 0) return next
  if (!wasInPool) return next
  var previousId = next.currentId
  var nextId = previousId

  if (normalizeOrder(order) === "Sequential") {
    var currentIndex = pool.findIndex(function(entry) { return entry.id === previousId })
    nextId = pool[(currentIndex + 1 + pool.length) % pool.length].id
  } else {
    if (next.queue.length === 0) {
      var shuffled = shuffledIds(pool, previousId, next.shuffleSeed)
      next.queue = shuffled.ids
      next.shuffleSeed = shuffled.seed
    }
    nextId = next.queue.shift() || previousId
  }

  if (previousId && nextId !== previousId) next.history = next.history.concat([previousId]).slice(-60)
  next.currentId = nextId
  if (nextId !== previousId) startEntryFresh(next)
  return next
}

function previousEntryState(state, collection, order, date) {
  var current = stateForCurrentDay(state, date)
  var pool = entriesForCollection(collection, date, current)
  if (current === state && navigationIsNoOp(state, pool, date)) return state
  var next = ensureCurrentInPool(copyNavigationState(current), pool, order)
  if (pool.length === 0) return next
  var currentId = next.currentId
  var previousId = ""
  while (next.history.length > 0 && !previousId) {
    var candidate = next.history.pop()
    if (pool.some(function(entry) { return entry.id === candidate })) previousId = candidate
  }
  if (!previousId) {
    var currentIndex = pool.findIndex(function(entry) { return entry.id === currentId })
    previousId = pool[(currentIndex - 1 + pool.length) % pool.length].id
  }
  if (normalizeOrder(order) === "Shuffle" && currentId && currentId !== previousId)
    next.queue.unshift(currentId)
  next.currentId = previousId
  if (previousId !== currentId) startEntryFresh(next)
  return next
}

function selectEntryState(state, id, date) {
  if (!validEntryId(id, state)) return state
  var current = stateForCurrentDay(state, date)
  if (current === state && current.currentId === id) return state
  var history = current.currentId
    ? current.history.concat([current.currentId]).slice(-60) : current.history
  return Object.assign({}, current, {
    currentId: id,
    history: history,
    queue: current.queue.filter(function(candidate) { return candidate !== id }),
    counts: {}
  })
}

function toggleFavoriteState(state, id, date) {
  if (!validEntryId(id, state)) return state
  var current = stateForCurrentDay(state, date)
  var favorites = current.favorites.slice()
  var index = favorites.indexOf(id)
  if (index >= 0) favorites.splice(index, 1)
  else favorites.push(id)
  return Object.assign({}, current, { favorites: favorites })
}

function isFavorite(state, id) {
  return state && Array.isArray(state.favorites) && state.favorites.indexOf(id) >= 0
}

function entryCount(state, entry) {
  if (!entry || !state || !state.counts) return 0
  return clampInteger(state.counts[entry.id], 0, entry.repeatCount, 0)
}

function isCompleted(state, entry) {
  return !!entry && entryCount(state, entry) >= entry.repeatCount
}

function incrementCountState(state, entry, date) {
  if (!entry) return state
  var current = stateForCurrentDay(state, date)
  var count = entryCount(current, entry)
  if (current === state && count >= entry.repeatCount) return state
  if (count >= entry.repeatCount) return current
  var counts = Object.assign({}, current.counts)
  count++
  counts[entry.id] = count
  return Object.assign({}, current, { counts: counts })
}

function togglePausedState(state, date) {
  var current = stateForCurrentDay(state, date)
  return Object.assign({}, current, { paused: !current.paused })
}

function isPersonalEntry(entry) {
  return !!entry && entry.personal === true
}

function personalEntryDraft(entry) {
  if (!isPersonalEntry(entry)) {
    return {
      id: "", arabic: "", title: "", translation: "", notes: "",
      repeatCount: 1, category: "General", includeInRotation: false
    }
  }
  return {
    id: entry.id,
    arabic: entry.arabic,
    title: entry.personalTitle || "",
    translation: entry.translation || "",
    notes: entry.personalNotes || "",
    repeatCount: entry.repeatCount,
    category: normalizePersonalCategory(entry.personalCategory),
    includeInRotation: entry.includeInRotation === true
  }
}

function personalEntryValidationError(values) {
  if (!values || typeof values !== "object" || Array.isArray(values))
    return "personalTextRequired"
  for (var index = 0; index < PERSONAL_TEXT_FIELDS.length; index++) {
    var field = PERSONAL_TEXT_FIELDS[index]
    var value = values[field.name]
    if (field.required && (typeof value !== "string" || value.trim() === ""))
      return field.emptyError
    if (value !== undefined && (typeof value !== "string"
        || value.trim().length > PERSONAL_LIMITS[field.limit])) return field.lengthError
  }
  if (typeof values.repeatCount !== "number" || !Number.isInteger(values.repeatCount)
      || values.repeatCount < PERSONAL_LIMITS.repeatMinimum
      || values.repeatCount > PERSONAL_LIMITS.repeatMaximum) return "personalRepeatInvalid"
  if (PERSONAL_CATEGORIES.indexOf(values.category) < 0
      || typeof values.includeInRotation !== "boolean") return "personalTextRequired"
  return ""
}

function personalEntryIsValid(values) {
  return personalEntryValidationError(values) === ""
}

function canAddPersonalEntry(state) {
  return !state || !Array.isArray(state.personalEntries)
    || state.personalEntries.length < PERSONAL_LIMITS.entries
}

function nextPersonalEntryId(state, date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  var base = "personal-" + Math.max(0, value.getTime()).toString(36)
  var id = base
  var suffix = 1
  while (validEntryId(id, state)) {
    id = base + "-" + suffix
    suffix++
  }
  return id
}

function storedPersonalEntry(id, values, existing, date) {
  var value = date && typeof date.toISOString === "function" && !isNaN(date.getTime()) ? date : new Date()
  return normalizePersonalEntry({
    id: id,
    arabic: values.arabic,
    title: values.title,
    translation: values.translation,
    notes: values.notes,
    repeatCount: values.repeatCount,
    category: values.category,
    includeInRotation: values.includeInRotation === true,
    createdAt: existing && existing.createdAt ? existing.createdAt : value.toISOString()
  })
}

function savePersonalEntryState(state, id, values, date) {
  if (!personalEntryIsValid(values)) return state
  var current = stateForCurrentDay(state, date)
  var entries = current.personalEntries.slice()
  var index = entries.findIndex(function(entry) { return entry.id === id })
  if (index < 0 && entries.length >= PERSONAL_LIMITS.entries) return state
  var entryId = index >= 0 ? entries[index].id : nextPersonalEntryId(current, date)
  var entry = storedPersonalEntry(entryId, values, index >= 0 ? entries[index] : null, date)
  if (!entry) return state
  if (index >= 0) entries[index] = entry
  else entries.push(entry)
  var counts = Object.assign({}, current.counts)
  if (current.currentId === entryId && counts[entryId] !== undefined)
    counts[entryId] = clampInteger(counts[entryId], 0, entry.repeatCount, 0)
  return Object.assign({}, current, { personalEntries: entries, counts: counts })
}

function deletePersonalEntryState(state, id, date) {
  var current = stateForCurrentDay(state, date)
  if (!current.personalEntries.some(function(entry) { return entry.id === id })) return state
  var counts = Object.assign({}, current.counts)
  delete counts[id]
  return Object.assign({}, current, {
    personalEntries: current.personalEntries.filter(function(entry) { return entry.id !== id }),
    currentId: current.currentId === id ? "" : current.currentId,
    favorites: current.favorites.filter(function(entryId) { return entryId !== id }),
    history: current.history.filter(function(entryId) { return entryId !== id }),
    queue: current.queue.filter(function(entryId) { return entryId !== id }),
    counts: counts
  })
}

function personalBackupText(state) {
  return JSON.stringify({
    format: PERSONAL_BACKUP_FORMAT,
    version: PERSONAL_BACKUP_VERSION,
    entries: normalizePersonalEntries(state && state.personalEntries)
  }, null, 2)
}

function validPersonalBackupEntry(value) {
  return !!value && typeof value === "object" && !Array.isArray(value)
    && typeof value.id === "string" && value.id.trim().length <= PERSONAL_LIMITS.id
    && personalEntryValidationError(value) === ""
    && PERSONAL_CATEGORIES.indexOf(value.category) >= 0
    && typeof value.includeInRotation === "boolean"
    && (value.createdAt === undefined || typeof value.createdAt === "string"
      && value.createdAt.length <= PERSONAL_LIMITS.createdAt)
}

function parsePersonalBackup(raw) {
  var source = asString(raw)
  if (source === "" || source.length > maximumStateBytes())
    return { ok: false, error: "invalid", entries: [] }
  var payload
  try {
    payload = JSON.parse(source)
  } catch (error) {
    return { ok: false, error: "invalid", entries: [] }
  }
  if (!payload || payload.format !== PERSONAL_BACKUP_FORMAT
      || payload.version !== PERSONAL_BACKUP_VERSION || !Array.isArray(payload.entries)
      || payload.entries.length > PERSONAL_LIMITS.entries
      || !payload.entries.every(validPersonalBackupEntry))
    return { ok: false, error: "invalid", entries: [] }

  var imported = normalizePersonalEntries(payload.entries)
  if (imported.length !== payload.entries.length)
    return { ok: false, error: "invalid", entries: [] }
  return { ok: true, error: "", entries: imported }
}

function importPersonalBackupState(state, raw, date) {
  var parsed = parsePersonalBackup(raw)
  if (!parsed.ok)
    return { ok: false, error: "invalid", state: state, count: 0 }

  var current = stateForCurrentDay(state, date)
  var entries = current.personalEntries.slice()
  var indexById = {}
  entries.forEach(function(entry, index) { indexById[entry.id] = index })
  parsed.entries.forEach(function(entry) {
    if (indexById[entry.id] === undefined) {
      indexById[entry.id] = entries.length
      entries.push(entry)
    } else {
      entries[indexById[entry.id]] = entry
    }
  })
  if (entries.length > PERSONAL_LIMITS.entries)
    return { ok: false, error: "limit", state: state, count: 0 }
  return {
    ok: true,
    error: "",
    count: parsed.entries.length,
    state: normalizeState(Object.assign({}, current, { personalEntries: entries }), date)
  }
}

function maximumStateBytes() {
  return 4 * 1024 * 1024
}

function tooltipText(entry, state, language, numerals) {
  if (!entry) return text("noFavorites", language)
  var count = entryCount(state, entry)
  var progress = progressText(count, entry.repeatCount, language, numerals)
  var chapter = categoryText(entry, language)
  var result = oneLine(entry.arabic) + "\n" + chapter + "  ·  " + progress
  if (language === "en" && entry.translation) result += "\n" + oneLine(entry.translation)
  return result
}

function normalizeSearch(value) {
  return asString(value).normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ـ/g, "")
    .toLocaleLowerCase()
    .replace(/[،؛؟,.!?:;()\[\]{}"'«»…/\\|_–—-]+/g, " ")
    .replace(/\s+/g, " ").trim()
}

function normalizeLibraryFilter(value) {
  var selected = asString(value)
  if (selected === "all") selected = "All"
  else if (selected === "favorites") selected = "Favorites"
  else if (selected === "personal") selected = "Personal"
  if (selected === "All" || selected === "Favorites" || selected === "Personal") return selected
  if (LIBRARY_SOURCE_DEFINITIONS.some(function(source) { return source.value === selected }))
    return selected
  if (selected.indexOf("Topic:") === 0 && TOPIC_BY_ID[selected.slice(6)] !== undefined)
    return selected
  return "All"
}

function libraryFilterOptions(language) {
  var result = personalViewOptions(language)
  result.push({ type: "section", label: text("sources", language) })
  result.push(definitionOption(ALL_VIEW_DEFINITION, language))
  LIBRARY_SOURCE_DEFINITIONS.forEach(function(source) {
    result.push(definitionOption(source, language))
  })
  result.push({ type: "separator" })
  result.push({ type: "section", label: text("topics", language) })
  TOPICS.forEach(function(topic) {
    result.push({ value: "Topic:" + topic.id, label: language === "en" ? topic.en : topic.ar })
  })
  return result
}

function sourceMatches(entry, source) {
  if (source === "hisn") return entry.id.indexOf("hisn-") === 0
  if (source === "quran") return entry.id.indexOf("quran-") === 0
  if (source === "sunnah") return entry.id.indexOf("prophetic-") === 0
  return false
}

function libraryPool(filter, state) {
  var selected = normalizeLibraryFilter(filter)
  var personal = personalEntriesForState(state)
  if (selected === "All") return ENTRIES.concat(personal)
  if (selected === "Personal") return personal
  if (selected === "Favorites") {
    var favoriteMap = {}
    uniqueValidIds(state && state.favorites, state).forEach(function(id) { favoriteMap[id] = true })
    return ENTRIES.concat(personal).filter(function(entry) { return favoriteMap[entry.id] === true })
  }
  if (selected.indexOf("Source:") === 0) {
    var source = selected.slice(7)
    return ENTRIES.filter(function(entry) { return sourceMatches(entry, source) })
  }
  var topicId = selected.slice(6)
  return ENTRIES.filter(function(entry) {
    var entryTopics = ENTRY_TOPICS[entry.id]
    return Array.isArray(entryTopics) && entryTopics.indexOf(topicId) >= 0
  })
}

function matchesSearch(entry, normalized) {
  if (normalized === "") return true
  if (!entry.personal && SEARCH_TEXT_BY_ID[entry.id] !== undefined)
    return SEARCH_TEXT_BY_ID[entry.id].indexOf(normalized) >= 0
  var topics = topicDefinitions(entry)
  var searchable = normalizeSearch([
      entry.arabic, entry.translation, entry.transliteration,
      categoryText(entry, "ar"), categoryText(entry, "en"), entry.sourceAr,
      entry.collectionEn, entry.collectionAr,
      topics.map(function(topic) { return topic.ar + " " + topic.en }).join(" ")
    ].map(asString).join(" "))
  if (entry.personal) return searchable.indexOf(normalized) >= 0
  SEARCH_TEXT_BY_ID[entry.id] = searchable
  return searchable.indexOf(normalized) >= 0
}

function searchLibraryEntries(query, entries) {
  var normalized = normalizeSearch(query)
  var source = Array.isArray(entries) ? entries : []
  if (normalized === "") return source
  return source.filter(function(entry) {
    return matchesSearch(entry, normalized)
  })
}

function textSizeMultiplier(value) {
  var normalized = normalizeTextSize(value)
  return normalized === "Small" ? 0.86 : normalized === "Large" ? 1.18 : 1
}
