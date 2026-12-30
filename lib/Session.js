.pragma library

var _lastBuckets = { advance: "", notification: "" }
var _sharedState = null
var _stores = []
var _openPanels = []

function claimBucket(type, bucket) {
  var key = String(bucket)
  if (key === _lastBuckets[type]) return false
  _lastBuckets[type] = key
  return true
}

function claimAutomaticAdvance(bucket) {
  return claimBucket("advance", bucket)
}

function claimNotification(bucket) {
  return claimBucket("notification", bucket)
}

function setPanelOpen(owner, open) {
  var index = _openPanels.indexOf(owner)
  if (open && index < 0) _openPanels.push(owner)
  else if (!open && index >= 0) _openPanels.splice(index, 1)
}

function anyPanelOpen() {
  return _openPanels.length > 0
}

// Each monitor has its own widget, but they all write to the same files.
function registerStore(store) {
  _stores.push(store)
}

function unregisterStore(store) {
  var index = _stores.indexOf(store)
  if (index >= 0) _stores.splice(index, 1)
  if (!_stores.length) _sharedState = null
}

function blockSaves() {
  _sharedState = null
  _stores.forEach(function(store) { store.blockSaves() })
}

function retryLoad() {
  _stores.forEach(function(store) { store.retryLoad() })
}

function currentState(fallback) {
  return _sharedState || fallback
}

function publishState(state) {
  _sharedState = state
  return state
}
