import fs from "node:fs"
import crypto from "node:crypto"
import vm from "node:vm"
import { fileURLToPath } from "node:url"

process.chdir(fileURLToPath(new URL("../..", import.meta.url)))

const EXPECTED_ENTRY_COUNT = 456
const EXPECTED_QURAN_AUDIT_SHA256 = "71c6580551a6acf68672d3778eccb8c789fe217ff1431d33e0ac4dc2c479323a"
const EXPECTED_EMBEDDED_QURAN_AUDIT_SHA256 = "7009d46e544d521f3028a42c84284b1543e800950505e9f0802b61223b764654"
const EMBEDDED_QURAN_REFERENCES = {
  "hisn-002": "2:152", "hisn-003": "33:41", "hisn-004": "33:35", "hisn-005": "7:205",
  "hisn-018": "3:190-200", "hisn-067": "23:14", "hisn-087": "112:1-4;113:1-5;114:1-6",
  "hisn-088": "2:255", "hisn-325": "3:159", "hisn-093": "2:255",
  "hisn-094": "112:1-4;113:1-5;114:1-6", "hisn-117": "2:255",
  "hisn-118": "112:1-4;113:1-5;114:1-6", "hisn-137": "112:1-4;113:1-5;114:1-6",
  "hisn-138": "2:255", "hisn-139": "2:285-286", "hisn-148": "32:1-30", "hisn-332": "67:1-30",
  "hisn-177": "57:3", "hisn-241": "18:1-10", "hisn-249": "43:13-14", "hisn-278": "2:201",
  "hisn-279": "2:158"
}
const QURAN_SURAH_NAMES = {
  2: ["البقرة", "Al-Baqarah"],
  3: ["آل عمران", "Ali 'Imran"],
  4: ["النساء", "An-Nisa"],
  5: ["المائدة", "Al-Ma'idah"],
  7: ["الأعراف", "Al-A'raf"],
  10: ["يونس", "Yunus"],
  11: ["هود", "Hud"],
  12: ["يوسف", "Yusuf"],
  14: ["إبراهيم", "Ibrahim"],
  17: ["الإسراء", "Al-Isra"],
  18: ["الكهف", "Al-Kahf"],
  20: ["طه", "Taha"],
  21: ["الأنبياء", "Al-Anbiya"],
  23: ["المؤمنون", "Al-Mu'minun"],
  25: ["الفرقان", "Al-Furqan"],
  26: ["الشعراء", "Ash-Shu'ara"],
  27: ["النمل", "An-Naml"],
  28: ["القصص", "Al-Qasas"],
  29: ["العنكبوت", "Al-'Ankabut"],
  35: ["فاطر", "Fatir"],
  37: ["الصافات", "As-Saffat"],
  40: ["غافر", "Ghafir"],
  46: ["الأحقاف", "Al-Ahqaf"],
  59: ["الحشر", "Al-Hashr"],
  60: ["الممتحنة", "Al-Mumtahanah"],
  66: ["التحريم", "At-Tahrim"],
  71: ["نوح", "Nuh"]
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
  "lib/Presentation.js",
  "lib/Session.js",
  "lib/State.js",
  "state/StateStore.qml",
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
for (const entry of corpus.entries) {
  assert(entry?.id && !entryIds.has(entry.id), `Invalid or duplicate entry id: ${entry?.id}`)
  entryIds.add(entry.id)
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

const quranAuditLines = []
for (const entry of corpus.entries.filter(entry => entry.id.startsWith("quran-"))) {
  const match = entry.sourceEn?.match(/\((\d+):(\d+)(?:-(\d+))?\)$/)
  assert(match, `Missing structured Qur'an reference: ${entry.id}`)
  const [, surahNumber, firstVerse, lastVerse = firstVerse] = match
  const names = QURAN_SURAH_NAMES[surahNumber]
  assert(names, `Unknown Qur'an surah number: ${surahNumber}`)
  const verseCount = Number(lastVerse) - Number(firstVerse) + 1
  const verseRange = firstVerse === lastVerse ? firstVerse : `${firstVerse}-${lastVerse}`
  const arabicLabel = verseCount === 1 ? "الآية" : verseCount === 2 ? "الآيتان" : "الآيات"
  const englishLabel = verseCount === 1 ? "verse" : "verses"
  assert(entry.sourceAr === `سورة ${names[0]}، ${arabicLabel}: ${verseRange}`,
    `Arabic Qur'an reference drift: ${entry.id}`)
  assert(entry.sourceEn === `Qur'an · Surah ${names[1]}, ${englishLabel} ${verseRange} (${surahNumber}:${verseRange})`,
    `English Qur'an reference drift: ${entry.id}`)
  quranAuditLines.push(`${entry.id}|${surahNumber}:${verseRange}|${entry.arabic.normalize("NFC")}`)
}
assert(quranAuditLines.length === 69, `Unexpected Qur'anic entry count: ${quranAuditLines.length}`)
const quranAuditHash = crypto.createHash("sha256").update(quranAuditLines.join("\n")).digest("hex")
assert(quranAuditHash === EXPECTED_QURAN_AUDIT_SHA256,
  "Qur'an text or references changed without a trusted-source review")

const entryById = new Map(corpus.entries.map(entry => [entry.id, entry]))
const embeddedQuranAuditLines = Object.entries(EMBEDDED_QURAN_REFERENCES).map(([id, reference]) => {
  const entry = entryById.get(id)
  assert(entry, `Missing embedded Qur'an entry: ${id}`)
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

const library = runModule("lib/Library.js", { Corpus: { CORPUS: corpus } })
const state = runModule("lib/State.js", { Library: library })
const presentation = runModule("lib/Presentation.js", { Library: library, State: state })
const schema = Object.fromEntries(manifest.barWidget.schema.map(field => [field.key, field]))
const runtimeKeys = Object.keys(presentation.SETTINGS_DEFAULTS).sort()
const defaultKeys = Object.keys(manifest.barWidget.defaults).sort()
const schemaKeys = Object.keys(schema).sort()
assert(same(runtimeKeys, defaultKeys) && same(runtimeKeys, schemaKeys),
  "Manifest setting keys differ from runtime settings")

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
  panelPosition: presentation.PANEL_POSITION_CHOICES,
  textSize: presentation.TEXT_SIZE_CHOICES
}
for (const [key, options] of Object.entries(runtimeOptions))
  assert(same(schema[key].options, options), `Manifest enum choices differ from runtime: ${key}`)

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
