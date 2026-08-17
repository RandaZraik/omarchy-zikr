import "Model.js" as Model
import QtQuick
import Quickshell
import Quickshell.Io
import "Session.js" as Session

QtObject {
    id: root

    property var state: Model.defaultState(new Date())
    property bool loaded: false
    property bool pendingSave: false
    property string savingText: ""
    property string lastSavedText: ""
    property int failedSaveAttempts: 0
    readonly property int saveDebounceMs: 750
    readonly property string statePath: Quickshell.statePath("omarchy-zikr-state.json")
    property FileView stateFile
    property Timer saveTimer

    function apply(value, persist) {
        state = value;
        Session.publishState(state);
        loaded = true;
        if (persist !== false) {
            pendingSave = true;
            failedSaveAttempts = 0;
            saveTimer.interval = root.saveDebounceMs;
            saveTimer.restart();
        }
    }

    function latestState() {
        return Session.currentState(state);
    }

    function syncSharedState() {
        var shared = latestState();
        if (shared === state)
            return ;

        state = shared;
        loaded = true;
    }

    function loadText(raw) {
        if (!loaded && Session.currentState(null)) {
            syncSharedState();
            return ;
        }
        var payload = String(raw || "");
        if (payload.trim() === "") {
            Session.publishState(state);
            loaded = true;
            return ;
        }
        if (payload.length > 256 * 1024) {
            console.warn("Zikr: ignored oversized state file");
            loaded = true;
            return ;
        }
        if (loaded && (payload === savingText || payload === lastSavedText))
            return ;

        try {
            apply(Model.normalizeState(JSON.parse(payload), new Date()), false);
        } catch (error) {
            console.warn("Zikr: ignored malformed state file");
            loaded = true;
        }
    }

    function flush() {
        if (!pendingSave)
            return ;

        var shared = latestState();
        if (shared !== state) {
            state = shared;
        }
        var value = JSON.stringify(shared, null, 2) + "\n";
        if (savingText === value) {
            pendingSave = false;
            return ;
        }
        pendingSave = false;
        savingText = value;
        stateFile.setText(value);
    }

    Component.onDestruction: root.flush()

    stateFile: FileView {
        path: root.statePath
        atomicWrites: true
        watchChanges: true
        printErrors: false
        onLoaded: root.loadText(text())
        onFileChanged: reload()
        onSaved: {
            root.lastSavedText = root.savingText;
            root.savingText = "";
            root.failedSaveAttempts = 0;
        }
        onSaveFailed: function(error) {
            root.pendingSave = true;
            root.savingText = "";
            root.failedSaveAttempts++;
            if (root.failedSaveAttempts <= 3) {
                root.saveTimer.interval = 250 * Math.pow(2, root.failedSaveAttempts - 1);
                root.saveTimer.restart();
            }
            console.warn("Zikr: could not save progress");
        }
    }

    saveTimer: Timer {
        interval: root.saveDebounceMs
        repeat: false
        onTriggered: root.flush()
    }

}
