import fs from "node:fs"
import vm from "node:vm"
import { fileURLToPath } from "node:url"

process.chdir(fileURLToPath(new URL("../..", import.meta.url)))

const EXPECTED_ENTRY_COUNT = 457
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
  "ui/DetailBlock.qml",
  "ui/FormTextArea.qml",
  "ui/LibraryPane.qml",
  "ui/Panel.qml",
  "ui/PersonalEntryPane.qml",
  "ui/ReaderPane.qml",
  "ui/ScrollableDropdown.qml",
  "ui/SettingsPane.qml"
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

console.log(`Validated ${EXPECTED_ENTRY_COUNT} entries and ${categoryIds.size} collections`)
