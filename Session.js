.pragma library

var _lastAdvanceBucket = ""
var _sharedState = null
var _openPanels = []

function claimAutomaticAdvance(bucket) {
  var key = String(bucket)
  if (key === _lastAdvanceBucket) return false
  _lastAdvanceBucket = key
  return true
}

function setPanelOpen(owner, open) {
  var index = _openPanels.indexOf(owner)
  if (open && index < 0) _openPanels.push(owner)
  else if (!open && index >= 0) _openPanels.splice(index, 1)
}

function anyPanelOpen() {
  return _openPanels.length > 0
}

function currentState(fallback) {
  return _sharedState || fallback
}

function publishState(state) {
  _sharedState = state
  return state
}
