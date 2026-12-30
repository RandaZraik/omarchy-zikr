.pragma library
.import "Library.js" as Library

var STATE_SCHEMA_VERSION = 3
var ORDER_CHOICES = ["Sequential", "Shuffle"]

function normalizeOrder(value) {
  var selected = value === undefined || value === null ? "" : String(value)
  return ORDER_CHOICES.indexOf(selected) >= 0 ? selected : "Shuffle"
}

function countValue(value, entry) {
  var number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.max(0, Math.min(entry.repeatCount, Math.round(number)))
}

function dateKey(date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  return value.getFullYear() + "-" + String(value.getMonth() + 1).padStart(2, "0")
    + "-" + String(value.getDate()).padStart(2, "0")
}

function initialShuffleSeed(date) {
  var value = date && typeof date.getTime === "function" && !isNaN(date.getTime()) ? date : new Date()
  var milliseconds = value.getTime()
  return xorshift((milliseconds >>> 0)
    ^ (Math.floor(milliseconds / 0x100000000) >>> 0) ^ 0x6d2b79f5)
}

function defaultState(date) {
  var shuffleSeed = initialShuffleSeed(date)
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    dayKey: dateKey(date),
    currentId: "",
    personalEntries: [],
    favorites: [],
    counts: {},
    history: [],
    queue: [],
    shuffleSeed: shuffleSeed,
    notificationNextAt: 0,
    notificationScheduleSignature: "",
    notificationSeed: xorshift(shuffleSeed ^ 0x9e3779b9),
    lastNotificationId: "",
    paused: false
  }
}

// Normalization repairs stale IDs, but a damaged file must never become writable defaults.
function validStoredProgress(value) {
  if (!value || !Number.isInteger(value.schemaVersion)
      || value.schemaVersion < 1 || value.schemaVersion > STATE_SCHEMA_VERSION
      || typeof value.dayKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.dayKey)
      || typeof value.currentId !== "string" || typeof value.paused !== "boolean"
      || !Number.isSafeInteger(value.shuffleSeed)
      || !value.counts || typeof value.counts !== "object" || Array.isArray(value.counts)
      || !Object.keys(value.counts).every(function(key) { return Number.isSafeInteger(value.counts[key]) }))
    return false
  if (![value.favorites, value.history, value.queue].every(function(ids) {
    return Array.isArray(ids) && ids.every(function(id) { return typeof id === "string" })
  })) return false
  if (value.schemaVersion >= 3 && (!Number.isSafeInteger(value.notificationNextAt)
      || !Number.isSafeInteger(value.notificationSeed)
      || typeof value.notificationScheduleSignature !== "string"
      || typeof value.lastNotificationId !== "string")) return false
  if (value.schemaVersion === 1 && value.personalEntries === undefined) return true
  var entries = value.personalEntries
  return Array.isArray(entries) && entries.length <= Library.maximumPersonalEntries()
    && entries.every(Library.validPersonalBackupEntry)
    && Library.normalizePersonalEntries(entries).length === entries.length
}

function normalizeState(value, date) {
  var fallback = defaultState(date)
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback
  var result = defaultState(date)
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value.dayKey || "")))
    result.dayKey = String(value.dayKey)
  result.personalEntries = Library.normalizePersonalEntries(value.personalEntries)
  result.currentId = Library.validEntryId(value.currentId, result) ? String(value.currentId) : ""
  result.favorites = Library.uniqueValidIds(value.favorites, result)
  result.history = Array.isArray(value.history)
    ? value.history.map(String).filter(function(id) {
        return Library.validEntryId(id, result)
      }).slice(-60) : []
  result.queue = Library.uniqueValidIds(value.queue, result)
  var seed = Number(value.shuffleSeed)
  result.shuffleSeed = Number.isSafeInteger(seed) && seed >= 0 ? seed >>> 0 : fallback.shuffleSeed
  var notificationNextAt = Number(value.notificationNextAt)
  result.notificationNextAt = Number.isFinite(notificationNextAt) && notificationNextAt > 0
    ? Math.round(notificationNextAt) : 0
  result.notificationScheduleSignature = Library.asString(value.notificationScheduleSignature)
    .slice(0, 64)
  var notificationSeed = Number(value.notificationSeed)
  result.notificationSeed = Number.isSafeInteger(notificationSeed) && notificationSeed >= 0
    ? notificationSeed >>> 0 : fallback.notificationSeed
  result.lastNotificationId = Library.validEntryId(value.lastNotificationId, result)
    ? String(value.lastNotificationId) : ""
  result.paused = value.paused === true
  if (value.dayKey === dateKey(date) && result.currentId !== "") {
    var rawCounts = value.counts && typeof value.counts === "object" && !Array.isArray(value.counts)
      ? value.counts : {}
    var entry = Library.entryById(result.currentId, result)
    var count = countValue(rawCounts[result.currentId], entry)
    if (count > 0) result.counts[result.currentId] = count
  }
  return result
}

function stateForCurrentDay(state, date) {
  var current = !state || state.schemaVersion !== STATE_SCHEMA_VERSION
      || !Array.isArray(state.personalEntries) ? normalizeState(state, date) : state
  var today = dateKey(date)
  if (current.dayKey === today) return current
  return Object.assign({}, current, { dayKey: today, counts: {} })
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

function sameArray(left, right) {
  if (left === right) return true
  if (!left || !right || left.length !== right.length) return false
  for (var index = 0; index < left.length; index++)
    if (left[index] !== right[index]) return false
  return true
}

function ensureCurrentInPool(state, pool, order) {
  if (pool.length === 0) {
    if (state.currentId === "" && state.queue.length === 0) return state
    return Object.assign({}, state, { currentId: "", queue: [] })
  }
  var currentIsValid = pool.some(function(entry) { return entry.id === state.currentId })
  if (!currentIsValid) {
    var queue = []
    var currentId = pool[0].id
    var shuffleSeed = state.shuffleSeed
    if (normalizeOrder(order) === "Shuffle") {
      var shuffled = shuffledIds(pool, "", shuffleSeed)
      currentId = shuffled.ids.shift() || currentId
      queue = shuffled.ids
      shuffleSeed = shuffled.seed
    }
    return Object.assign({}, state, {
      currentId: currentId,
      history: [],
      queue: queue,
      counts: {},
      shuffleSeed: shuffleSeed
    })
  }
  var validPool = {}
  pool.forEach(function(entry) { validPool[entry.id] = true })
  var queue = normalizeOrder(order) === "Sequential" ? []
    : state.queue.filter(function(id) { return validPool[id] && id !== state.currentId })
  return sameArray(queue, state.queue) ? state : Object.assign({}, state, { queue: queue })
}

function ensureCurrent(state, collection, order, date) {
  if (state && state.dayKey !== dateKey(date))
    return nextEntryState(state, collection, order, date)
  var current = stateForCurrentDay(state, date)
  return ensureCurrentInPool(current,
    Library.entriesForCollection(collection, date, current), order)
}

function navigationIsNoOp(state, pool, date) {
  if (!state || state.dayKey !== dateKey(date)) return false
  if (pool.length === 0) return state.currentId === ""
  return pool.length === 1 && state.currentId === pool[0].id
}

function nextEntryState(state, collection, order, date) {
  var current = stateForCurrentDay(state, date)
  var originalId = Library.validEntryId(current.currentId, current) ? String(current.currentId) : ""
  var pool = Library.entriesForCollection(collection, date, current)
  if (current === state && navigationIsNoOp(state, pool, date)) return state
  var wasInPool = pool.some(function(entry) { return entry.id === originalId })
  var normalized = ensureCurrentInPool(current, pool, order)
  if (pool.length === 0 || !wasInPool) return normalized
  var next = Object.assign({}, normalized, {
    history: normalized.history.slice(),
    queue: normalized.queue.slice()
  })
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
  if (previousId && nextId !== previousId)
    next.history = next.history.concat([previousId]).slice(-60)
  next.currentId = nextId
  if (nextId !== previousId) next.counts = {}
  return next
}

function previousEntryState(state, collection, order, date) {
  var current = stateForCurrentDay(state, date)
  var pool = Library.entriesForCollection(collection, date, current)
  if (current === state && navigationIsNoOp(state, pool, date)) return state
  var normalized = ensureCurrentInPool(current, pool, order)
  if (pool.length === 0) return normalized
  var next = Object.assign({}, normalized, {
    history: normalized.history.slice(),
    queue: normalized.queue.slice()
  })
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
  if (previousId !== currentId) next.counts = {}
  return next
}

function selectEntryState(state, id, date) {
  if (!Library.validEntryId(id, state)) return state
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
  if (!Library.validEntryId(id, state)) return state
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
  return countValue(state.counts[entry.id], entry)
}

function progressRatio(currentCount, entry) {
  if (!entry || entry.repeatCount <= 0) return 0
  return countValue(currentCount, entry) / entry.repeatCount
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
  counts[entry.id] = count + 1
  return Object.assign({}, current, { counts: counts })
}

function togglePausedState(state, date) {
  var current = stateForCurrentDay(state, date)
  return Object.assign({}, current, { paused: !current.paused })
}

function savePersonalEntryState(state, id, values, date) {
  if (Library.personalEntryValidationError(values) !== "") return state
  var current = stateForCurrentDay(state, date)
  var entries = current.personalEntries.slice()
  var index = entries.findIndex(function(entry) { return entry.id === id })
  if (index < 0 && !Library.canAddPersonalEntry(current)) return state
  var entryId = index >= 0 ? entries[index].id : Library.nextPersonalEntryId(current, date)
  var entry = Library.storedPersonalEntry(
    entryId, values, index >= 0 ? entries[index] : null, date)
  if (!entry) return state
  if (index >= 0) entries[index] = entry
  else entries.push(entry)
  var counts = Object.assign({}, current.counts)
  if (current.currentId === entryId && counts[entryId] !== undefined)
    counts[entryId] = countValue(counts[entryId], entry)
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
    lastNotificationId: current.lastNotificationId === id ? "" : current.lastNotificationId,
    counts: counts
  })
}

function importPersonalBackupState(state, raw, date) {
  var parsed = Library.parsePersonalBackup(raw)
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
  if (entries.length > Library.maximumPersonalEntries())
    return { ok: false, error: "limit", state: state, count: 0 }
  return {
    ok: true,
    error: "",
    count: parsed.entries.length,
    state: normalizeState(Object.assign({}, current, { personalEntries: entries }), date)
  }
}
