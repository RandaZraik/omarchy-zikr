.pragma library
.import "../data/Corpus.js" as Corpus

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
  { value: "Favorites", key: "favorites", icon: "󰓎" },
  { value: "Personal", key: "personal", icon: "󰀄" }
]
var ALL_VIEW_DEFINITION = { value: "All", key: "allEntries", icon: "󰕰" }
var AUTOMATIC_VIEW_DEFINITION = {
  value: "Automatic", key: "automaticByTime", icon: "󰅐"
}
var TOPICAL_COLLECTION_DEFINITIONS = [
  { value: "Morning", key: "morning", sourceCategory: "morning",
    icon: "󰖜", dividerBefore: true },
  { value: "Evening", key: "evening", sourceCategory: "evening", icon: "󰖛" },
  { value: "Purification", key: "purification", sourceCategory: "purification",
    icon: "󰖌" },
  { value: "Home", key: "home", sourceCategory: "home", icon: "󰋜" },
  { value: "Mosque", key: "mosque", sourceCategory: "mosque", icon: "" },
  { value: "Prayer", key: "prayer", sourceCategory: "prayer", icon: "" },
  { value: "After prayer", key: "afterPrayer", sourceCategory: "after-prayer",
    icon: "󰕹" },
  { value: "Sleep", key: "sleep", sourceCategory: "sleep", icon: "󰋣" },
  { value: "Hardship", key: "hardship", sourceCategory: "hardship", icon: "󰕥" },
  { value: "Protection", key: "protection", sourceCategory: "protection",
    icon: "󰒘" },
  { value: "Illness and loss", key: "illnessLoss", sourceCategory: "illness-loss",
    icon: "󰗶" },
  { value: "Debt", key: "debt", sourceCategory: "debt", icon: "󰆼" },
  { value: "Food and fasting", key: "foodFasting", sourceCategory: "food-fasting",
    icon: "󰩰" },
  { value: "Travel", key: "travel", sourceCategory: "travel", icon: "󰀝" },
  { value: "Marriage and children", key: "marriageChildren",
    sourceCategory: "marriage-children", icon: "󰡉" },
  { value: "Wind and rain", key: "windRain", sourceCategory: "wind-rain",
    icon: "󰖗" },
  { value: "Hajj and Umrah", key: "hajjUmrah", sourceCategory: "hajj-umrah",
    icon: "" },
  { value: "Forgiveness", key: "forgiveness", sourceCategory: "forgiveness",
    icon: "󱃱" },
  { value: "Praise", key: "praise", sourceCategory: "praise", icon: "󱅻" },
  { value: "Remembrance", key: "remembrance", sourceCategory: "remembrance",
    icon: "󱅻" }
]
var READING_CATEGORY_DEFINITIONS = TOPICAL_COLLECTION_DEFINITIONS.concat([
  { value: "Quranic", key: "quranic", sourceCategory: "quranic", icon: "" },
  { value: "Jawami", key: "jawami", sourceCategory: "jawami", icon: "󰗚" }
])
var READER_COLLECTION_DEFINITIONS = [
  AUTOMATIC_VIEW_DEFINITION,
  ALL_VIEW_DEFINITION
].concat(READING_CATEGORY_DEFINITIONS)
var COLLECTION_DEFINITIONS = [
  ALL_VIEW_DEFINITION,
  AUTOMATIC_VIEW_DEFINITION
].concat(PERSONAL_VIEW_DEFINITIONS).concat(READING_CATEGORY_DEFINITIONS)
var LIBRARY_FILTER_DEFINITIONS = COLLECTION_DEFINITIONS.filter(function(definition) {
  return definition.value !== "Automatic"
})
var COLLECTION_VALUES = COLLECTION_DEFINITIONS.map(function(definition) {
  return definition.value
})
var LIBRARY_FILTER_VALUES = LIBRARY_FILTER_DEFINITIONS.map(function(definition) {
  return definition.value
})
var PERSONAL_CATEGORY_DEFINITIONS = [
  { value: "General", key: "general", icon: "󰓼" }
].concat(TOPICAL_COLLECTION_DEFINITIONS)
var PERSONAL_CATEGORIES = PERSONAL_CATEGORY_DEFINITIONS.map(function(definition) {
  return definition.value
})
var PERSONAL_CATEGORY_KEYS = {}
PERSONAL_CATEGORY_DEFINITIONS.forEach(function(definition) {
  PERSONAL_CATEGORY_KEYS[definition.value] = definition.key
})
var BUILT_IN_COLLECTION_BY_VALUE = {}
READER_COLLECTION_DEFINITIONS.forEach(function(definition) {
  BUILT_IN_COLLECTION_BY_VALUE[definition.value] = definition
})
var ENTRIES = Corpus.CORPUS.entries
var ENTRY_BY_ID = {}
var SEARCH_TEXT_BY_ID = {}
ENTRIES.forEach(function(entry) { ENTRY_BY_ID[entry.id] = entry })
var SOURCE_CATEGORY_BY_ID = {}
var ENTRIES_BY_SOURCE_CATEGORY = {}
Corpus.CORPUS.categories.forEach(function(category) {
  SOURCE_CATEGORY_BY_ID[category.id] = category
  ENTRIES_BY_SOURCE_CATEGORY[category.id] = category.entryIds.map(function(id) {
    return ENTRY_BY_ID[id]
  })
})
var GENERAL_ENTRIES = ENTRIES.filter(function(entry) {
  return entry.rotationEligible === true && entry.timeOfDay === "any"
})

function asString(value) {
  return value === undefined || value === null ? "" : String(value)
}

function clampInteger(value, minimum, maximum, fallback) {
  var number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(minimum, Math.min(maximum, Math.round(number)))
}

function normalizedChoice(value, choices, fallback) {
  var selected = asString(value)
  return choices.indexOf(selected) >= 0 ? selected : fallback
}

function collectionDefinitions() {
  return COLLECTION_DEFINITIONS
}

function libraryFilterDefinitions() {
  return LIBRARY_FILTER_DEFINITIONS
}

function personalCategoryDefinitions() {
  return PERSONAL_CATEGORY_DEFINITIONS
}

function personalCategoryKey(value) {
  return PERSONAL_CATEGORY_KEYS[value] || "general"
}

function builtInEntryCount() {
  return ENTRIES.length
}

function maximumEntryCount() {
  return ENTRIES.length + PERSONAL_LIMITS.entries
}

function maximumPersonalEntries() {
  return PERSONAL_LIMITS.entries
}

function normalizeCollection(value) {
  var selected = asString(value)
  if (selected === "Full rotation" || selected === "General") selected = "All"
  if (selected === "Prophetic") selected = "Jawami"
  return normalizedChoice(selected, COLLECTION_VALUES, "Automatic")
}

function normalizeLibraryFilter(value) {
  var selected = asString(value)
  if (selected === "all") selected = "All"
  else if (selected === "favorites") selected = "Favorites"
  else if (selected === "personal") selected = "Personal"
  else if (selected === "Prophetic") selected = "Jawami"
  return normalizedChoice(selected, LIBRARY_FILTER_VALUES, "All")
}

function normalizePersonalCategory(value) {
  return normalizedChoice(value, PERSONAL_CATEGORIES, "General")
}

function boundedText(value, maximumLength) {
  return asString(value).trim().slice(0, maximumLength)
}

function normalizePersonalEntry(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  var rawId = asString(value.id).trim()
  if (rawId.length > PERSONAL_LIMITS.id) return null
  var fields = {}
  PERSONAL_TEXT_FIELDS.forEach(function(field) {
    fields[field.name] = boundedText(value[field.name], PERSONAL_LIMITS[field.limit])
  })
  if (!/^personal-[a-z0-9][a-z0-9-]*$/.test(rawId) || fields.arabic === "") return null
  return {
    id: rawId,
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
  return {
    id: value.id,
    personal: true,
    personalTitle: value.title || "",
    personalCategory: value.category,
    personalNotes: value.notes,
    includeInRotation: value.includeInRotation,
    chapterId: 0,
    chapterAr: value.title || "",
    chapterEn: value.title || "",
    arabic: value.arabic,
    translation: value.translation,
    transliteration: "",
    repeatCount: value.repeatCount,
    timeOfDay: value.category,
    sourceAr: value.notes,
    sourceEn: value.notes,
    gradeAr: "",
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
  values.forEach(function(value) {
    var id = asString(value)
    if (!seen[id] && validEntryId(id, state)) {
      seen[id] = true
      result.push(id)
    }
  })
  return result
}

function automaticPeriod(date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  var hour = value.getHours()
  if (hour >= 5 && hour < 10) return "Morning"
  if (hour >= 16 && hour < 21) return "Evening"
  return "General"
}

function sourceEntriesForCollection(selected) {
  if (selected === "General") return GENERAL_ENTRIES
  var definition = BUILT_IN_COLLECTION_BY_VALUE[selected]
  return definition && ENTRIES_BY_SOURCE_CATEGORY[definition.sourceCategory]
    ? ENTRIES_BY_SOURCE_CATEGORY[definition.sourceCategory] : []
}

function entriesForCollection(collection, date, state) {
  var selected = normalizeCollection(collection)
  if (selected === "Automatic") selected = automaticPeriod(date)
  var personal = personalEntriesForState(state)
  if (selected === "All") return ENTRIES.concat(personal.filter(function(entry) {
    return entry.includeInRotation
  }))
  if (selected === "Personal") return personal
  var favoriteMap = {}
  if (selected === "Favorites")
    uniqueValidIds(state && state.favorites, state).forEach(function(id) { favoriteMap[id] = true })
  if (selected === "Favorites") return ENTRIES.concat(personal).filter(function(entry) {
    return favoriteMap[entry.id] === true
  })
  return sourceEntriesForCollection(selected).concat(personal.filter(function(entry) {
    return entry.includeInRotation && entry.personalCategory === selected
  }))
}

function currentEntry(state, collection, date) {
  var selected = entryById(state && state.currentId, state)
  if (selected) return selected
  var pool = entriesForCollection(collection, date, state)
  return pool.length > 0 ? pool[0] : null
}

function personalEntryDraft(entry) {
  if (!entry || !entry.personal) {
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

function isPersonalEntry(entry) {
  return !!entry && entry.personal === true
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

function canAddPersonalEntry(state) {
  return !state || !Array.isArray(state.personalEntries)
    || state.personalEntries.length < PERSONAL_LIMITS.entries
}

function nextPersonalEntryId(state, date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  var base = "personal-" + Math.max(0, value.getTime()).toString(36)
  var id = base
  var suffix = 1
  while (validEntryId(id, state)) id = base + "-" + suffix++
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
    && typeof value.includeInRotation === "boolean"
    && (value.createdAt === undefined || typeof value.createdAt === "string"
      && value.createdAt.length <= PERSONAL_LIMITS.createdAt)
}

function maximumStateBytes() {
  return 4 * 1024 * 1024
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
  return imported.length === payload.entries.length
    ? { ok: true, error: "", entries: imported }
    : { ok: false, error: "invalid", entries: [] }
}

function normalizeSearch(value) {
  return asString(value).normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ـ/g, "")
    .toLocaleLowerCase()
    .replace(/[،؛؟,.!?:;()\[\]{}"'«»…/\\|_–—-]+/g, " ")
    .replace(/\s+/g, " ").trim()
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
  return sourceEntriesForCollection(selected).concat(personal.filter(function(entry) {
    return entry.personalCategory === selected
  }))
}

function searchableText(entry) {
  return [entry.arabic, entry.translation, entry.transliteration,
    entry.chapterAr, entry.chapterEn, entry.personalTitle,
    entry.personalCategory, entry.sourceAr].map(asString).join(" ")
}

function matchesSearch(entry, normalized, aliasProvider) {
  if (normalized === "") return true
  if (!entry.personal && SEARCH_TEXT_BY_ID[entry.id] !== undefined)
    return SEARCH_TEXT_BY_ID[entry.id].indexOf(normalized) >= 0
  var aliases = entry.personal && typeof aliasProvider === "function"
    ? aliasProvider(entry) : ""
  var searchable = normalizeSearch(searchableText(entry) + " " + asString(aliases))
  if (!entry.personal) SEARCH_TEXT_BY_ID[entry.id] = searchable
  return searchable.indexOf(normalized) >= 0
}

function searchEntries(query, entries, aliasProvider) {
  var normalized = normalizeSearch(query)
  var source = Array.isArray(entries) ? entries : []
  return normalized === "" ? source : source.filter(function(entry) {
    return matchesSearch(entry, normalized, aliasProvider)
  })
}
