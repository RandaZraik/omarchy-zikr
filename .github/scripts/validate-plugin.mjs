import fs from "node:fs"
import crypto from "node:crypto"
import vm from "node:vm"
import { fileURLToPath } from "node:url"

process.chdir(fileURLToPath(new URL("../..", import.meta.url)))

const EXPECTED_ENTRY_COUNT = 465
// Verified against Tanzil Uthmani 1.1 with pause/sajdah marks and tatweel enabled.
// Text SHA-256: 6933e133dd56db778c801bf738848454e43648105a151e8d84d86a7cae39ec5f
// Metadata SHA-256: 8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a
const EXPECTED_QURAN_AUDIT_SHA256 = "a5836079e4e53a5a020c2b51774af8c3a15d61ad075bde8a951eea58e6e369cc"
const EXPECTED_EMBEDDED_QURAN_AUDIT_SHA256 = "346b9201ee0daba6e8ad497b33907dff2c24e2e0028c7863fbdac6e9b1acf6c5"
const EMBEDDED_QURAN_REFERENCES = {
  "hisn-002": "2:152", "hisn-003": "33:41", "hisn-004": "33:35", "hisn-005": "7:205",
  "hisn-018": "3:190-200", "hisn-067": "23:14", "hisn-087": "112:1-4;113:1-5;114:1-6",
  "hisn-088": "2:255", "hisn-325": "3:159", "hisn-093": "2:255",
  "hisn-094": "112:1-4;113:1-5;114:1-6", "hisn-117": "2:255",
  "hisn-118": "112:1-4;113:1-5;114:1-6", "hisn-137": "112:1-4;113:1-5;114:1-6",
  "hisn-138": "2:255", "hisn-139": "2:285-286", "hisn-148": "32:1-30", "hisn-332": "67:1-30",
  "hisn-177": "57:3", "hisn-241": "18:1-10", "hisn-249": "43:13-14", "hisn-336": "43:13-14", "hisn-278": "2:201",
  "hisn-279": "2:158"
}
const QURAN_SURAH_NAMES = {
  2: ["البقرة", "Al-Baqarah", 286],
  3: ["آل عمران", "Ali 'Imran", 200],
  4: ["النساء", "An-Nisa", 176],
  5: ["المائدة", "Al-Ma'idah", 120],
  7: ["الأعراف", "Al-A'raf", 206],
  10: ["يونس", "Yunus", 109],
  11: ["هود", "Hud", 123],
  12: ["يوسف", "Yusuf", 111],
  13: ["الرعد", "Ar-Ra'd", 43],
  14: ["إبراهيم", "Ibrahim", 52],
  17: ["الإسراء", "Al-Isra", 111],
  18: ["الكهف", "Al-Kahf", 110],
  20: ["طه", "Taha", 135],
  21: ["الأنبياء", "Al-Anbiya", 112],
  23: ["المؤمنون", "Al-Mu'minun", 118],
  25: ["الفرقان", "Al-Furqan", 77],
  26: ["الشعراء", "Ash-Shu'ara", 227],
  27: ["النمل", "An-Naml", 93],
  28: ["القصص", "Al-Qasas", 88],
  29: ["العنكبوت", "Al-'Ankabut", 69],
  32: ["السجدة", "As-Sajdah", 30],
  33: ["الأحزاب", "Al-Ahzab", 73],
  35: ["فاطر", "Fatir", 45],
  37: ["الصافات", "As-Saffat", 182],
  39: ["الزمر", "Az-Zumar", 75],
  40: ["غافر", "Ghafir", 85],
  43: ["الزخرف", "Az-Zukhruf", 89],
  46: ["الأحقاف", "Al-Ahqaf", 35],
  57: ["الحديد", "Al-Hadid", 29],
  59: ["الحشر", "Al-Hashr", 24],
  60: ["الممتحنة", "Al-Mumtahanah", 13],
  65: ["الطلاق", "At-Talaq", 12],
  66: ["التحريم", "At-Tahrim", 12],
  67: ["الملك", "Al-Mulk", 30],
  71: ["نوح", "Nuh", 28],
  112: ["الإخلاص", "Al-Ikhlas", 4],
  113: ["الفلق", "Al-Falaq", 5],
  114: ["الناس", "An-Nas", 6]
}
const assert = (condition, message) => {
  if (!condition)
    throw new Error(message)
}
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right)
const moduleSource = file => fs.readFileSync(file, "utf8")
  .replace(/^\s*\.pragma\s+library\s*$/gm, "")
  .replace(/^\s*\.import\s+.*$/gm, "")
const scripts = new Map()
const compile = file => {
  if (!scripts.has(file))
    scripts.set(file, new vm.Script(moduleSource(file), { filename: file }))
  return scripts.get(file)
}
const runModule = (file, globals = {}) => {
  const context = { ...globals }
  compile(file).runInNewContext(context)
  return context
}

const manifest = JSON.parse(fs.readFileSync("manifest.json", "utf8"))
const requiredFiles = [
  manifest.entryPoints.barWidget,
  "LICENSE",
  "README.md",
  "data/Corpus.js",
  "lib/Library.js",
  "lib/Notifications.js",
  "lib/Plugin.js",
  "lib/Presentation.js",
  "lib/Session.js",
  "lib/State.js",
  "state/StateStore.qml",
  "state/read_state.py",
  "services/NotificationScheduler.qml",
  "ui/FormTextArea.qml",
  "ui/LibraryPane.qml",
  "ui/Panel.qml",
  "ui/PersonalEntryPane.qml",
  "ui/ReaderPane.qml",
  "ui/ScrollableDropdown.qml",
  "ui/SettingsPane.qml",
  "ui/ZikrTheme.qml"
]
for (const file of requiredFiles)
  assert(file && fs.existsSync(file), `Missing packaged file: ${file || "manifest entry point"}`)

const javascriptFiles = ["data/Corpus.js", ...fs.readdirSync("lib")
  .filter(file => file.endsWith(".js")).map(file => `lib/${file}`)]
for (const file of javascriptFiles)
  compile(file)

const corpus = runModule("data/Corpus.js").CORPUS
assert(Array.isArray(corpus?.entries) && corpus.entries.length === EXPECTED_ENTRY_COUNT,
  `Unexpected source-record count: ${corpus?.entries?.length ?? "missing"}`)

const entryIds = new Set()
const chapterMetadataById = new Map()
const chapterIdByMetadata = new Map()
for (const entry of corpus.entries) {
  assert(entry?.id && !entryIds.has(entry.id), `Invalid or duplicate entry id: ${entry?.id}`)
  entryIds.add(entry.id)

  assert(Number.isInteger(entry.chapterId) && entry.chapterId > 0 && entry.chapterAr,
    `Invalid chapter metadata: ${entry.id}`)
  const chapterMetadata = JSON.stringify([entry.chapterAr, entry.chapterEn || ""])
  assert(!chapterMetadataById.has(entry.chapterId)
      || chapterMetadataById.get(entry.chapterId) === chapterMetadata,
    `Chapter id maps to multiple titles: ${entry.chapterId}`)
  assert(!chapterIdByMetadata.has(chapterMetadata)
      || chapterIdByMetadata.get(chapterMetadata) === entry.chapterId,
    `Chapter title maps to multiple ids: ${entry.chapterAr}`)
  chapterMetadataById.set(entry.chapterId, chapterMetadata)
  chapterIdByMetadata.set(chapterMetadata, entry.chapterId)
}

const categoryIds = new Set()
for (const category of corpus.categories || []) {
  assert(category?.id && !categoryIds.has(category.id)
      && Array.isArray(category.entryIds) && category.entryIds.length > 0,
    `Invalid category: ${category?.id}`)
  categoryIds.add(category.id)
  const members = new Set()
  for (const id of category.entryIds) {
    assert(entryIds.has(id) && !members.has(id), `Invalid ${category.id} member: ${id}`)
    members.add(id)
  }
}

const normalizeArabic = value => String(value).normalize("NFKD")
  .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, "")
  .replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/ـ/g, "").replace(/[^\u0621-\u063a\u0641-\u064a0-9]+/g, " ")
  .replace(/\s+/g, " ").trim()
const arabicIndicNumber = value => Number([...value]
  .map(digit => "٠١٢٣٤٥٦٧٨٩".indexOf(digit)).join(""))
const ayahMarkers = value => [...String(value).matchAll(/۝([٠-٩]+)/g)]
  .map(match => arabicIndicNumber(match[1]))

const quranAuditLines = []
const quranicIds = new Set(corpus.categories
  .find(category => category.id === "quranic")?.entryIds || [])
for (const entry of corpus.entries.filter(entry => entry.id.startsWith("quran-"))) {
  assert(quranicIds.has(entry.id), `Qur'an entry missing from Quranic collection: ${entry.id}`)
  assert(entry.chapterEn && entry.gradeAr === "" && entry.virtueAr === "",
    `Invalid Qur'an descriptive metadata: ${entry.id}`)
  assert(entry.repeatCount === 1 && entry.timeOfDay === "any"
      && entry.rotationEligible === true,
    `Invalid Qur'an reading metadata: ${entry.id}`)
  const match = entry.sourceEn?.match(/\((\d+):(\d+)(?:-(\d+))?\)$/)
  assert(match, `Missing structured Qur'an reference: ${entry.id}`)
  const [, surahNumber, firstVerse, lastVerse = firstVerse] = match
  const names = QURAN_SURAH_NAMES[surahNumber]
  assert(names, `Unknown Qur'an surah number: ${surahNumber}`)
  const firstVerseNumber = Number(firstVerse)
  const lastVerseNumber = Number(lastVerse)
  assert(firstVerseNumber >= 1 && lastVerseNumber >= firstVerseNumber
      && lastVerseNumber <= names[2],
    `Invalid Qur'an verse range: ${entry.id}`)
  const verseCount = Number(lastVerse) - Number(firstVerse) + 1
  const verseRange = firstVerse === lastVerse ? firstVerse : `${firstVerse}-${lastVerse}`
  const entryAyahMarkers = ayahMarkers(entry.arabic)
  if (verseCount > 1) {
    const internalMarkers = Array.from(
      { length: verseCount - 1 }, (_, index) => Number(firstVerse) + index)
    assert(same(entryAyahMarkers, internalMarkers)
        || same(entryAyahMarkers, [...internalMarkers, Number(lastVerse)]),
      `Invalid Qur'an ayah boundaries: ${entry.id}`)
  }
  const arabicLabel = verseCount === 1 ? "الآية" : verseCount === 2 ? "الآيتان" : "الآيات"
  const englishLabel = verseCount === 1 ? "verse" : "verses"
  assert(entry.sourceAr === `سورة ${names[0]}، ${arabicLabel}: ${verseRange}`,
    `Arabic Qur'an reference drift: ${entry.id}`)
  assert(entry.sourceEn === `Qur'an · Surah ${names[1]}, ${englishLabel} ${verseRange} (${surahNumber}:${verseRange})`,
    `English Qur'an reference drift: ${entry.id}`)
  quranAuditLines.push(`${entry.id}|${surahNumber}:${verseRange}|${entry.arabic.normalize("NFC")}`)
}
assert(quranAuditLines.length === 78, `Unexpected Qur'anic entry count: ${quranAuditLines.length}`)
const quranAuditHash = crypto.createHash("sha256").update(quranAuditLines.join("\n")).digest("hex")
assert(quranAuditHash === EXPECTED_QURAN_AUDIT_SHA256,
  "Qur'an text or references changed without a trusted-source review")

const entryById = new Map(corpus.entries.map(entry => [entry.id, entry]))
const embeddedQuranAuditLines = Object.entries(EMBEDDED_QURAN_REFERENCES).map(([id, reference]) => {
  const entry = entryById.get(id)
  assert(entry, `Missing embedded Qur'an entry: ${id}`)
  const expectedMarkers = reference.split(";").flatMap(part => {
    const match = part.match(/^(\d+):(\d+)(?:-(\d+))?$/)
    assert(match, `Invalid embedded Qur'an reference: ${id}`)
    const [, surahNumber, firstVerse, lastVerse = firstVerse] = match
    const names = QURAN_SURAH_NAMES[surahNumber]
    assert(names && Number(firstVerse) >= 1 && Number(lastVerse) >= Number(firstVerse)
        && Number(lastVerse) <= names[2],
      `Invalid embedded Qur'an verse range: ${id}`)
    if (firstVerse === lastVerse)
      return []
    const first = Number(firstVerse)
    return Array.from({ length: Number(lastVerse) - first + 1 }, (_, index) => first + index)
  })
  if (expectedMarkers.length > 0)
    assert(same(ayahMarkers(entry.arabic), expectedMarkers),
      `Invalid embedded Qur'an ayah boundaries: ${id}`)
  return `${id}|${reference}|${entry.sourceAr.normalize("NFC")}|${entry.arabic.normalize("NFC")}`
})
const embeddedQuranAuditHash = crypto.createHash("sha256")
  .update(embeddedQuranAuditLines.join("\n")).digest("hex")
assert(embeddedQuranAuditHash === EXPECTED_EMBEDDED_QURAN_AUDIT_SHA256,
  "Embedded Qur'an text or references changed without a trusted-source review")

const textGroups = new Map()
for (const entry of corpus.entries) {
  const key = normalizeArabic(entry.arabic)
  if (!textGroups.has(key))
    textGroups.set(key, [])
  textGroups.get(key).push(entry.id)
}
const signatures = groups => groups.map(group => [...group].sort().join(",")).sort()
const collisions = signatures([...textGroups.values()].filter(group => group.length > 1))
const reviewed = signatures(corpus.reviewedTextVariants || [])
assert(same(collisions, reviewed), "Arabic text collisions changed without review")

const plugin = runModule("lib/Plugin.js")
const library = runModule("lib/Library.js", { Corpus: { CORPUS: corpus } })
const state = runModule("lib/State.js", { Library: library })
const notifications = runModule("lib/Notifications.js", { Library: library, State: state })
const session = runModule("lib/Session.js")
const presentation = runModule("lib/Presentation.js", {
  Library: library, Notifications: notifications, State: state
})
const schema = Object.fromEntries(manifest.barWidget.schema.map(field => [field.key, field]))
assert(manifest.id === plugin.ID, "Manifest id differs from runtime plugin id")
const runtimeKeys = Object.keys(presentation.SETTINGS_DEFAULTS).sort()
const defaultKeys = Object.keys(manifest.barWidget.defaults).sort()
const schemaKeys = Object.keys(schema).sort()
assert(same(runtimeKeys, defaultKeys) && same(runtimeKeys, schemaKeys),
  "Manifest setting keys differ from runtime settings")
const settingsFieldKeys = presentation.settingsFields("en").map(field => field.key).sort()
assert(same(runtimeKeys, settingsFieldKeys),
  "Runtime setting is missing from the in-widget settings form")

for (const [key, value] of Object.entries(presentation.SETTINGS_DEFAULTS)) {
  assert(schema[key]?.defaultValue === value && manifest.barWidget.defaults[key] === value,
    `Manifest setting drift: ${key}`)
}
for (const field of manifest.barWidget.schema) {
  if (field.type === "enum")
    assert(field.options.includes(field.defaultValue), `Invalid enum default: ${field.key}`)
}

const runtimeOptions = {
  language: presentation.LANGUAGE_CHOICES,
  numerals: presentation.NUMERAL_CHOICES,
  collection: library.COLLECTION_VALUES,
  order: state.ORDER_CHOICES,
  barFormat: presentation.BAR_FORMAT_CHOICES,
  interval: presentation.INTERVAL_CHOICES,
  notificationUnit: notifications.UNIT_CHOICES,
  panelPosition: presentation.PANEL_POSITION_CHOICES,
  textSize: presentation.TEXT_SIZE_CHOICES
}
for (const [key, options] of Object.entries(runtimeOptions))
  assert(same(schema[key].options, options), `Manifest enum choices differ from runtime: ${key}`)
assert(schema.notificationFrequency.min === notifications.MIN_FREQUENCY
    && schema.notificationFrequency.max === notifications.MAX_FREQUENCY,
  "Manifest notification frequency range differs from runtime")
assert(schema.notificationHour.min === notifications.MIN_HOUR
    && schema.notificationHour.max === notifications.MAX_HOUR,
  "Manifest notification hour range differs from runtime")
assert(schema.notificationDurationSeconds.min === notifications.MIN_DURATION_SECONDS
    && schema.notificationDurationSeconds.max === notifications.MAX_DURATION_SECONDS,
  "Manifest notification duration range differs from runtime")
assert(notifications.durationMilliseconds(notifications.DEFAULT_DURATION_SECONDS)
      === notifications.DEFAULT_DURATION_SECONDS * 1000
    && notifications.durationMilliseconds(notifications.MIN_DURATION_SECONDS - 1)
      === notifications.MIN_DURATION_SECONDS * 1000
    && notifications.durationMilliseconds(notifications.MAX_DURATION_SECONDS + 1)
      === notifications.MAX_DURATION_SECONDS * 1000,
  "Notification duration normalization is incorrect")

const runtimeCategoryIds = []
for (const definition of library.READER_COLLECTION_DEFINITIONS) {
  if (!definition.sourceCategory)
    continue
  runtimeCategoryIds.push(definition.sourceCategory)
  const category = library.SOURCE_CATEGORY_BY_ID[definition.sourceCategory]
  assert(category, `Unknown source category: ${definition.sourceCategory}`)
  const actual = library.libraryPool(definition.value, {}).map(entry => entry.id)
  assert(same(actual, category.entryIds), `Collection membership drift: ${definition.value}`)
}
assert(same(runtimeCategoryIds.sort(), [...categoryIds].sort()),
  "Corpus categories differ from runtime collections")

const now = new Date("2026-08-20T07:00:00Z")
const initial = state.defaultState(now)
const firstSchema = { ...initial, schemaVersion: 1 }
delete firstSchema.personalEntries
assert(state.validStoredProgress(initial) && state.validStoredProgress(firstSchema),
  "Current or original progress cannot be loaded")
for (const damaged of [null, [], {}, { ...initial, counts: [] },
  { ...initial, history: [null] }, { ...initial, personalEntries: [{}] }])
  assert(!state.validStoredProgress(damaged), "Damaged progress would be overwritten")
assert(library.libraryPool("All", initial).length === EXPECTED_ENTRY_COUNT, "Library count drift")
const ready = state.ensureCurrent(initial, "Morning", "Sequential", now)
assert(ready.currentId && state.ensureCurrent(ready, "Morning", "Sequential", now) === ready,
  "State reducer smoke test failed")

const morningPool = library.entriesForCollection("Morning", now, initial)
const shuffleInitial = { ...state.defaultState(now), shuffleSeed: 0x12345678 }
const expectedShuffle = state.shuffledIds(morningPool, "", shuffleInitial.shuffleSeed)
const alternateShuffle = state.shuffledIds(morningPool, "", 0x87654321)
assert(!same(expectedShuffle.ids, alternateShuffle.ids),
  "Shuffle seed does not affect queue order")
const shuffledReady = state.ensureCurrent(shuffleInitial, "Morning", "Shuffle", now)
assert(shuffledReady.currentId === expectedShuffle.ids[0]
    && same(shuffledReady.queue, expectedShuffle.ids.slice(1)),
  "Shuffle does not start from the randomized queue")

let rotated = shuffledReady
const seen = new Set([rotated.currentId])
for (let index = 1; index < morningPool.length; index++) {
  rotated = state.nextEntryState(rotated, "Morning", "Shuffle", now)
  assert(!seen.has(rotated.currentId), "Shuffle repeated before exhausting its queue")
  seen.add(rotated.currentId)
}
assert(seen.size === morningPool.length, "Shuffle did not cover the complete collection")
const afterCycle = state.nextEntryState(rotated, "Morning", "Shuffle", now)
assert(morningPool.length < 2 || afterCycle.currentId !== rotated.currentId,
  "Shuffle repeated at a queue boundary")

const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
const persisted = { ...shuffledReady, counts: { [shuffledReady.currentId]: 1 } }
const reloaded = state.normalizeState(persisted, tomorrow)
const nextDay = state.ensureCurrent(reloaded, "Morning", "Shuffle", tomorrow)
assert(nextDay.dayKey === state.dateKey(tomorrow)
    && (morningPool.length < 2 || nextDay.currentId !== shuffledReady.currentId)
    && Object.keys(nextDay.counts).length === 0,
  "Day rollover did not advance to a fresh zikr")
assert(state.defaultState(now).shuffleSeed
    !== state.defaultState(new Date(now.getTime() + 1)).shuffleSeed,
  "Fresh state uses a fixed shuffle seed")

const beforeNoon = new Date(2026, 7, 20, 10, 30)
const noonToday = new Date(2026, 7, 20, 12, 0).getTime()
const noonTomorrow = new Date(2026, 7, 21, 12, 0).getTime()
assert(notifications.firstScheduledAt(beforeNoon, 1, "Days", 12) === noonToday,
  "Daily notifications do not start at the next selected hour")
assert(notifications.firstScheduledAt(new Date(2026, 7, 20, 12, 30), 1, "Days", 12)
    === noonTomorrow,
  "Daily notifications do not roll past an elapsed selected hour")
assert(notifications.firstScheduledAt(beforeNoon, 3, "Hours", 12)
    === beforeNoon.getTime() + 3 * 60 * 60 * 1000,
  "Hourly notification interval is incorrect")
assert(notifications.firstScheduledAt(beforeNoon, 15, "Minutes", 12)
    === beforeNoon.getTime() + 15 * 60 * 1000,
  "Minute notification interval is incorrect")
assert(notifications.firstScheduledAt(beforeNoon, 2, "Days", 9)
    === new Date(2026, 7, 22, 9, 0).getTime(),
  "Multi-day notification interval is incorrect")
assert(notifications.followingScheduledAt(
  new Date(2026, 7, 25, 13, 0), noonToday, 2, "Days", 12)
    === new Date(2026, 7, 26, 12, 0).getTime(),
  "Missed multi-day notifications do not resume at one future occurrence")

const scheduleInitial = notifications.scheduleState(initial, beforeNoon, 1, "Days", 12)
assert(scheduleInitial.notificationNextAt === noonToday
    && scheduleInitial.notificationScheduleSignature === "Days:1:12"
    && notifications.scheduleState(scheduleInitial, beforeNoon, 1, "Days", 12) === scheduleInitial,
  "Notification schedule initialization is not stable")
const firstNotification = notifications.chooseEntry(morningPool, "", 0x12345678)
const secondNotification = notifications.chooseEntry(
  morningPool, firstNotification.entry.id, firstNotification.seed)
assert(firstNotification.entry && secondNotification.entry
    && (morningPool.length < 2 || firstNotification.entry.id !== secondNotification.entry.id),
  "Random notifications repeat the previous zikr")
assert(session.claimNotification("daily:1") && !session.claimNotification("daily:1")
    && session.claimNotification("daily:2"),
  "Multiple bar instances can claim the same notification")

const sequentialNextDay = state.ensureCurrent(ready, "Morning", "Sequential", tomorrow)
const readyIndex = morningPool.findIndex(entry => entry.id === ready.currentId)
assert(sequentialNextDay.currentId
    === morningPool[(readyIndex + 1) % morningPool.length].id
    && state.ensureCurrent(
      sequentialNextDay, "Morning", "Sequential", tomorrow) === sequentialNextDay,
  "Sequential day rollover did not advance exactly once")

const evening = new Date(now)
evening.setHours(17)
const eveningPool = library.entriesForCollection("Automatic", evening, shuffledReady)
const eveningIds = new Set(eveningPool.map(entry => entry.id))
const morningOnly = morningPool.find(entry => !eveningIds.has(entry.id))
assert(morningOnly, "Automatic rotation test needs distinct period entries")
const beforeEvening = {
  ...shuffledReady, currentId: morningOnly.id, history: [], queue: [], counts: {}
}
const expectedEvening = state.shuffledIds(
  eveningPool, "", beforeEvening.shuffleSeed)
const eveningReady = state.ensureCurrent(
  beforeEvening, "Automatic", "Shuffle", evening)
assert(eveningReady.currentId === expectedEvening.ids[0]
    && same(eveningReady.queue, expectedEvening.ids.slice(1)),
  "Automatic period change did not start from a shuffled queue")

console.log(`Validated ${EXPECTED_ENTRY_COUNT} entries and ${categoryIds.size} collections`)
