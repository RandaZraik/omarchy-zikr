.pragma library
.import "Library.js" as Library
.import "State.js" as State

var UNIT_MINUTES = "Minutes"
var UNIT_HOURS = "Hours"
var UNIT_DAYS = "Days"
var UNIT_CHOICES = [UNIT_MINUTES, UNIT_HOURS, UNIT_DAYS]
var MIN_FREQUENCY = 1
var MAX_FREQUENCY = 59
var MIN_HOUR = 0
var MAX_HOUR = 23
var DEFAULT_FREQUENCY = MIN_FREQUENCY
var DEFAULT_UNIT = UNIT_DAYS
var DEFAULT_HOUR = 12
var BODY_MAX_CLUSTERS = 280
var MIN_DURATION_SECONDS = 5
var MAX_DURATION_SECONDS = 30
var DEFAULT_DURATION_SECONDS = 20

function normalizeFrequency(value) {
  return Library.clampInteger(value, MIN_FREQUENCY, MAX_FREQUENCY, DEFAULT_FREQUENCY)
}

function normalizeUnit(value) {
  return Library.normalizedChoice(value, UNIT_CHOICES, DEFAULT_UNIT)
}

function normalizeHour(value) {
  return Library.clampInteger(value, MIN_HOUR, MAX_HOUR, DEFAULT_HOUR)
}

function normalizeDuration(value) {
  return Library.clampInteger(
    value, MIN_DURATION_SECONDS, MAX_DURATION_SECONDS, DEFAULT_DURATION_SECONDS)
}

function durationMilliseconds(value) {
  return normalizeDuration(value) * 1000
}

function scheduleSignature(frequency, unit, hour) {
  var amount = normalizeFrequency(frequency)
  var normalizedUnit = normalizeUnit(unit)
  return normalizedUnit === UNIT_DAYS
    ? normalizedUnit + ":" + amount + ":" + normalizeHour(hour)
    : normalizedUnit + ":" + amount
}

function normalizeDate(value) {
  return value && typeof value.getTime === "function" && !isNaN(value.getTime())
    ? value : new Date()
}

function relativeScheduledAt(date, amount, unit) {
  if (unit === UNIT_MINUTES)
    return date.getTime() + amount * 60 * 1000
  if (unit === UNIT_HOURS)
    return date.getTime() + amount * 60 * 60 * 1000
  return 0
}

function firstScheduledAt(now, frequency, unit, hour) {
  var current = normalizeDate(now)
  var amount = normalizeFrequency(frequency)
  var normalizedUnit = normalizeUnit(unit)
  var relative = relativeScheduledAt(current, amount, normalizedUnit)
  if (relative > 0) return relative

  var target = new Date(current.getFullYear(), current.getMonth(), current.getDate(),
    normalizeHour(hour), 0, 0, 0)
  if (amount === 1 && target.getTime() > current.getTime())
    return target.getTime()
  target.setDate(target.getDate() + amount)
  return target.getTime()
}

function followingScheduledAt(now, previousAt, frequency, unit, hour) {
  var current = normalizeDate(now)
  var amount = normalizeFrequency(frequency)
  var normalizedUnit = normalizeUnit(unit)
  var relative = relativeScheduledAt(current, amount, normalizedUnit)
  if (relative > 0) return relative

  var previous = Number(previousAt)
  if (!Number.isFinite(previous) || previous <= 0)
    return firstScheduledAt(current, amount, UNIT_DAYS, hour)
  var target = new Date(previous)
  target.setMinutes(0, 0, 0)
  target.setHours(normalizeHour(hour))
  do {
    target.setDate(target.getDate() + amount)
  } while (target.getTime() <= current.getTime())
  return target.getTime()
}

function scheduleState(state, now, frequency, unit, hour) {
  var signature = scheduleSignature(frequency, unit, hour)
  var nextAt = Number(state.notificationNextAt)
  if (state.notificationScheduleSignature === signature
      && Number.isFinite(nextAt) && nextAt > 0)
    return state
  return Object.assign({}, state, {
    notificationScheduleSignature: signature,
    notificationNextAt: firstScheduledAt(now, frequency, unit, hour)
  })
}

function clearScheduleState(state) {
  if (state.notificationScheduleSignature === "" && Number(state.notificationNextAt) === 0)
    return state
  return Object.assign({}, state, {
    notificationScheduleSignature: "",
    notificationNextAt: 0
  })
}

function chooseEntry(entries, lastId, seed) {
  var pool = Array.isArray(entries) ? entries : []
  if (pool.length === 0)
    return { entry: null, seed: State.xorshift(seed) }
  var candidates = pool.length > 1 ? pool.filter(function(entry) {
    return entry.id !== lastId
  }) : pool
  var nextSeed = State.xorshift(seed)
  return {
    entry: candidates[nextSeed % candidates.length],
    seed: nextSeed
  }
}
