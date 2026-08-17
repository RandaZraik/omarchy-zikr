.pragma library
.import "Corpus.js" as Corpus

var STATE_SCHEMA_VERSION = 1
var ENTRIES = Corpus.CORPUS.entries
var COLLECTIONS = Corpus.CORPUS.collections
var ENTRY_BY_ID = {}
var SEARCH_TEXT_BY_ID = {}

ENTRIES.forEach(function(entry) {
  ENTRY_BY_ID[entry.id] = entry
})

var UI = {
  en: {
    reader: "Read", library: "Library", settings: "Settings", search: "Search all %1 entries",
    previous: "Previous", next: "Next", favorite: "Favorite", unfavorite: "Remove favorite",
    copy: "Copy", copied: "Copied", details: "Source details",
    source: "Source", virtue: "Virtue",
    tapToCount: "Tap to count",
    automatic: "Automatic",
    general: "General", morning: "Morning", evening: "Evening",
    afterPrayer: "After prayer", sleep: "Sleep", quranic: "Quranic supplications",
    prophetic: "Prophetic supplications",
    fullRotation: "Full rotation",
    favorites: "Favorites", allEntries: "All entries",
    noResults: "No matching entries", noFavorites: "No favorites yet",
    resume: "Resume", pause: "Pause",
    apply: "Apply", reset: "Reset", displaySettings: "Bar display",
    rotationSettings: "Rotation", readerSettings: "Reader", appearanceSettings: "Appearance",
    interfaceLanguage: "Interface language", numeralsSetting: "Numerals",
    barCollection: "Bar collection", orderSetting: "Order", barFormatSetting: "Bar format",
    barWidthSetting: "Bar text width", contextSetting: "Show chapter context in bar",
    advanceSetting: "Automatic advance", pauseOpenSetting: "Pause while panel is open",
    counterSetting: "Show repetition progress in bar", translationSetting: "Show English translation",
    transliterationSetting: "Show transliteration", sourceSetting: "Show source details",
    panelPositionSetting: "Panel position", textSizeSetting: "Reader text size",
    interfaceFontSetting: "Bar and interface font", arabicFontSetting: "Arabic reader font",
    fontPlaceholder: "Leave empty to use the default font",
    autoChoice: "Automatic", englishChoice: "English", arabicChoice: "Arabic",
    nativeChoice: "Localized", latinChoice: "Latin", sequentialChoice: "Sequential",
    shuffleChoice: "Shuffle", arabicTextChoice: "Arabic text", translationChoice: "Translation",
    bothChoice: "Arabic + translation", chapterChoice: "Chapter", compactChoice: "Compact",
    manualChoice: "Manual", minuteChoice: "1 minute", minutes5Choice: "5 minutes",
    minutes15Choice: "15 minutes", minutes30Choice: "30 minutes", hourChoice: "1 hour",
    anchoredChoice: "Anchored", centeredChoice: "Centered", smallChoice: "Small",
    mediumChoice: "Medium", largeChoice: "Large"
  },
  ar: {
    reader: "الذكر", library: "المكتبة", settings: "الإعدادات", search: "ابحث في %1 ذكرًا ودعاءً",
    previous: "السابق", next: "التالي", favorite: "إضافة للمفضلة", unfavorite: "إزالة من المفضلة",
    copy: "نسخ", copied: "نُسخ", details: "المصدر والتخريج",
    source: "المصدر", virtue: "الفضل",
    tapToCount: "اضغط للعدّ",
    automatic: "تلقائي",
    general: "عام", morning: "الصباح", evening: "المساء",
    afterPrayer: "بعد الصلاة", sleep: "النوم", quranic: "الأدعية القرآنية",
    prophetic: "جوامع الدعاء النبوي",
    fullRotation: "الدورة الكاملة",
    favorites: "المفضلة", allEntries: "كل الأذكار والأدعية",
    noResults: "لا توجد نتائج", noFavorites: "لا توجد مفضلة بعد",
    resume: "متابعة", pause: "إيقاف",
    apply: "تطبيق", reset: "استعادة الافتراضي", displaySettings: "العرض في الشريط",
    rotationSettings: "التنقّل", readerSettings: "القارئ", appearanceSettings: "المظهر",
    interfaceLanguage: "لغة الواجهة", numeralsSetting: "الأرقام",
    barCollection: "مجموعة الشريط", orderSetting: "ترتيب الأذكار", barFormatSetting: "صيغة الشريط",
    barWidthSetting: "عرض نص الشريط", contextSetting: "إظهار باب الذكر في الشريط",
    advanceSetting: "الانتقال التلقائي", pauseOpenSetting: "الإيقاف عند فتح النافذة",
    counterSetting: "إظهار عدّ التكرار في الشريط", translationSetting: "إظهار الترجمة الإنجليزية",
    transliterationSetting: "إظهار الكتابة الصوتية", sourceSetting: "إظهار تفاصيل المصدر",
    panelPositionSetting: "موضع النافذة", textSizeSetting: "حجم نص القارئ",
    interfaceFontSetting: "خط الشريط والواجهة", arabicFontSetting: "خط النص العربي",
    fontPlaceholder: "اتركه فارغًا لاستخدام الخط الافتراضي",
    autoChoice: "تلقائي", englishChoice: "الإنجليزية", arabicChoice: "العربية",
    nativeChoice: "محلية", latinChoice: "لاتينية", sequentialChoice: "بالتسلسل",
    shuffleChoice: "عشوائي", arabicTextChoice: "النص العربي", translationChoice: "الترجمة",
    bothChoice: "العربية والترجمة", chapterChoice: "الباب", compactChoice: "مختصر",
    manualChoice: "يدوي", minuteChoice: "دقيقة", minutes5Choice: "٥ دقائق",
    minutes15Choice: "١٥ دقيقة", minutes30Choice: "٣٠ دقيقة", hourChoice: "ساعة",
    anchoredChoice: "تحت الشريط", centeredChoice: "وسط الشاشة", smallChoice: "صغير",
    mediumChoice: "متوسط", largeChoice: "كبير"
  }
}

var ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"
var COLLECTION_KEYS = {
  "Automatic": "automatic",
  "General": "general",
  "Morning": "morning",
  "Evening": "evening",
  "After prayer": "afterPrayer",
  "Sleep": "sleep",
  "Quranic": "quranic",
  "Prophetic": "prophetic",
  "Full rotation": "fullRotation",
  "Favorites": "favorites"
}
var LANGUAGE_CHOICES = ["Auto", "English", "العربية"]
var NUMERAL_CHOICES = ["Native", "Latin"]
var ORDER_CHOICES = ["Sequential", "Shuffle"]
var BAR_FORMAT_CHOICES = ["Arabic", "Translation", "Both", "Chapter", "Compact"]
var INTERVAL_CHOICES = ["Manual", "1 minute", "5 minutes", "15 minutes", "30 minutes", "1 hour"]
var PANEL_POSITION_CHOICES = ["Anchored", "Centered"]
var TEXT_SIZE_CHOICES = ["Small", "Medium", "Large"]
var SETTINGS_DEFAULTS = {
  language: "العربية", numerals: "Native", collection: "Automatic", order: "Shuffle",
  barFormat: "Arabic", maxCharacters: 72, showContext: true, interval: "1 minute",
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
  return normalizedChoice(value, Object.keys(COLLECTION_KEYS), SETTINGS_DEFAULTS.collection)
}

function collectionSettingOptions(language) {
  return Object.keys(COLLECTION_KEYS).map(function(value) {
    return { value: value, label: text(COLLECTION_KEYS[value], language) }
  })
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
  return [
    { group: text("displaySettings", lang), key: "language", type: "enum",
      label: text("interfaceLanguage", lang), options: settingOptions(
        LANGUAGE_CHOICES, ["autoChoice", "englishChoice", "arabicChoice"], lang) },
    { group: text("displaySettings", lang), key: "numerals", type: "enum",
      label: text("numeralsSetting", lang), options: settingOptions(
        NUMERAL_CHOICES, ["nativeChoice", "latinChoice"], lang) },
    { group: text("displaySettings", lang), key: "barFormat", type: "enum",
      label: text("barFormatSetting", lang), options: settingOptions(
        BAR_FORMAT_CHOICES,
        ["arabicTextChoice", "translationChoice", "bothChoice", "chapterChoice", "compactChoice"], lang) },
    { group: text("displaySettings", lang), key: "maxCharacters", type: "integer",
      label: text("barWidthSetting", lang), minimum: 12, maximum: 160, step: 2 },
    { group: text("displaySettings", lang), key: "showContext", type: "boolean",
      label: text("contextSetting", lang) },
    { group: text("displaySettings", lang), key: "showCounter", type: "boolean",
      label: text("counterSetting", lang) },

    { group: text("rotationSettings", lang), key: "collection", type: "enum",
      label: text("barCollection", lang), options: collectionSettingOptions(lang) },
    { group: text("rotationSettings", lang), key: "order", type: "enum",
      label: text("orderSetting", lang), options: settingOptions(
        ORDER_CHOICES, ["sequentialChoice", "shuffleChoice"], lang) },
    { group: text("rotationSettings", lang), key: "interval", type: "enum",
      label: text("advanceSetting", lang), options: settingOptions(
        INTERVAL_CHOICES,
        ["manualChoice", "minuteChoice", "minutes5Choice", "minutes15Choice", "minutes30Choice", "hourChoice"], lang) },
    { group: text("rotationSettings", lang), key: "pauseWhileOpen", type: "boolean",
      label: text("pauseOpenSetting", lang) },

    { group: text("readerSettings", lang), key: "showTranslation", type: "boolean",
      label: text("translationSetting", lang) },
    { group: text("readerSettings", lang), key: "showTransliteration", type: "boolean",
      label: text("transliterationSetting", lang) },
    { group: text("readerSettings", lang), key: "showSource", type: "boolean",
      label: text("sourceSetting", lang) },
    { group: text("readerSettings", lang), key: "textSize", type: "enum",
      label: text("textSizeSetting", lang), options: settingOptions(
        TEXT_SIZE_CHOICES, ["smallChoice", "mediumChoice", "largeChoice"], lang) },

    { group: text("appearanceSettings", lang), key: "panelPosition", type: "enum",
      label: text("panelPositionSetting", lang), options: settingOptions(
        PANEL_POSITION_CHOICES, ["anchoredChoice", "centeredChoice"], lang) },
    { group: text("appearanceSettings", lang), key: "fontFamily", type: "string",
      label: text("interfaceFontSetting", lang), placeholder: text("fontPlaceholder", lang) },
    { group: text("appearanceSettings", lang), key: "arabicFontFamily", type: "string",
      label: text("arabicFontSetting", lang), placeholder: text("fontPlaceholder", lang) }
  ]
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
  var total = clampInteger(count, 0, ENTRIES.length, ENTRIES.length)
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

function contextLabel(entry, language) {
  if (!entry) return ""
  var value = language === "en" && entry.chapterEn ? entry.chapterEn : entry.chapterAr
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
  if (selected === "Chapter")
    return language === "en" && entry.chapterEn ? entry.chapterEn : entry.chapterAr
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

function entryById(id) {
  return ENTRY_BY_ID[asString(id)] || null
}

function validEntryId(id) {
  return entryById(id) !== null
}

function uniqueValidIds(values) {
  if (!Array.isArray(values)) return []
  var result = []
  var seen = {}
  for (var index = 0; index < values.length; index++) {
    var id = asString(values[index])
    if (!seen[id] && validEntryId(id)) {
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
  result.currentId = validEntryId(value.currentId) ? String(value.currentId) : ""
  result.favorites = uniqueValidIds(value.favorites)
  result.history = Array.isArray(value.history)
    ? value.history.map(asString).filter(validEntryId).slice(-60) : []
  result.queue = uniqueValidIds(value.queue)
  var seed = Number(value.shuffleSeed)
  result.shuffleSeed = Number.isSafeInteger(seed) && seed >= 0 ? seed >>> 0 : fallback.shuffleSeed
  result.paused = value.paused === true

  if (value.dayKey === result.dayKey && result.currentId !== "") {
    var rawCounts = value.counts && typeof value.counts === "object" && !Array.isArray(value.counts)
      ? value.counts : {}
    var entry = entryById(result.currentId)
    var count = clampInteger(rawCounts[result.currentId], 0, entry.repeatCount, 0)
    if (count > 0) result.counts[result.currentId] = count
  }
  return result
}

function automaticPeriod(date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  var hour = value.getHours()
  if (hour >= 4 && hour < 12) return "Morning"
  if (hour >= 15) return "Evening"
  return "General"
}

function entriesForCollection(collection, date, favorites) {
  var selected = normalizeCollection(collection)
  if (selected === "Automatic") selected = automaticPeriod(date)
  if (selected === "Full rotation") return ENTRIES
  var favoriteMap = null
  if (selected === "Favorites") {
    favoriteMap = {}
    var favoriteIds = uniqueValidIds(favorites)
    for (var favoriteIndex = 0; favoriteIndex < favoriteIds.length; favoriteIndex++)
      favoriteMap[favoriteIds[favoriteIndex]] = true
  }

  return ENTRIES.filter(function(entry) {
    if (selected === "Favorites") return favoriteMap[entry.id] === true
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
  var selected = entryById(state && state.currentId)
  if (selected) return selected
  var pool = entriesForCollection(collection, date, state && state.favorites)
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
  if (!state || state.dayKey !== dateKey(date)) return normalizeState(state, date)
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
  var pool = entriesForCollection(collection, date, current.favorites)
  return ensureCurrentInPool(copyNavigationState(current), pool, order)
}

function nextEntryState(state, collection, order, date) {
  var current = stateForCurrentDay(state, date)
  var originalId = validEntryId(current.currentId) ? String(current.currentId) : ""
  var pool = entriesForCollection(collection, date, current.favorites)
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
  var pool = entriesForCollection(collection, date, current.favorites)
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
  if (!validEntryId(id)) return state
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
  if (!validEntryId(id)) return state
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

function tooltipText(entry, state, language, numerals) {
  if (!entry) return text("noFavorites", language)
  var count = entryCount(state, entry)
  var progress = progressText(count, entry.repeatCount, language, numerals)
  var chapter = language === "en" && entry.chapterEn ? entry.chapterEn : entry.chapterAr
  var result = oneLine(entry.arabic) + "\n" + chapter + "  ·  " + progress
  if (language === "en" && entry.translation) result += "\n" + oneLine(entry.translation)
  return result
}

function normalizeSearch(value) {
  return asString(value).normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ـ/g, "")
    .toLocaleLowerCase().replace(/\s+/g, " ").trim()
}

function normalizeLibraryFilter(value) {
  var selected = asString(value)
  if (selected === "all" || selected === "favorites") return selected
  return COLLECTIONS.some(function(collection) { return collection.id === selected }) ? selected : "all"
}

function libraryFilterOptions(language) {
  var arabic = language === "ar"
  var result = [
    { value: "all", label: text("allEntries", language) },
    { value: "favorites", label: text("favorites", language) }
  ]
  var quranic = COLLECTIONS.find(function(collection) { return collection.id === "quranic" })
  if (quranic) result.push({ value: quranic.id, label: arabic ? quranic.ar : quranic.en })
  var prophetic = COLLECTIONS.find(function(collection) { return collection.id === "prophetic" })
  if (prophetic) result.push({ value: prophetic.id, label: arabic ? prophetic.ar : prophetic.en })
  COLLECTIONS.forEach(function(collection) {
    if (collection.id !== "quranic" && collection.id !== "prophetic")
      result.push({ value: collection.id, label: arabic ? collection.ar : collection.en })
  })
  return result
}

function libraryPool(filter, favorites) {
  var selected = normalizeLibraryFilter(filter)
  if (selected === "all") return ENTRIES
  if (selected === "favorites") {
    var favoriteMap = {}
    uniqueValidIds(favorites).forEach(function(id) { favoriteMap[id] = true })
    return ENTRIES.filter(function(entry) { return favoriteMap[entry.id] === true })
  }
  return ENTRIES.filter(function(entry) { return entry.collection === selected })
}

function matchesSearch(entry, normalized) {
  if (normalized === "") return true
  if (SEARCH_TEXT_BY_ID[entry.id] === undefined)
    SEARCH_TEXT_BY_ID[entry.id] = normalizeSearch([
      entry.arabic, entry.translation, entry.transliteration,
      entry.chapterAr, entry.chapterEn, entry.sourceAr,
      entry.collectionEn, entry.collectionAr
    ].map(asString).join(" "))
  return SEARCH_TEXT_BY_ID[entry.id].indexOf(normalized) >= 0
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
